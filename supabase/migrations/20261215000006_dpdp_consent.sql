-- DPDP: consent records, per-channel contact sharing, enquiry minimisation, audit log, retention.

-- ---------- consent ledger (proof of consent and withdrawal) ----------
-- Append-only. user_id has no foreign key so records survive account deletion until their retention ends.
create table public.consent_log (
  id              bigint generated always as identity primary key,
  user_id         uuid not null,
  purpose         text not null check (purpose in (
                    'age_18_plus', 'terms_privacy', 'publish_profile', 'featured',
                    'email_after_enquiry', 'email_public', 'phone_after_enquiry', 'phone_public')),
  granted         boolean not null,
  notice_version  text not null,
  created_at      timestamptz not null default now()
);
create index consent_log_user_idx on public.consent_log (user_id, purpose, created_at desc);
alter table public.consent_log enable row level security;

create policy "users read their own consent records"
  on public.consent_log for select to authenticated using (user_id = (select auth.uid()));
create policy "users record their own consent"
  on public.consent_log for insert to authenticated with check (user_id = (select auth.uid()));
-- No update or delete policies: the ledger is append-only for users.

-- Latest decision per purpose for the signed-in user.
create view public.my_consents
with (security_invoker = true) as
  select distinct on (purpose) purpose, granted, notice_version, created_at
    from public.consent_log
   where user_id = auth.uid()
   order by purpose, created_at desc;

-- ---------- per-channel contact visibility ----------
create type public.contact_visibility as enum ('hidden', 'after_enquiry', 'public');
alter table public.coach_private
  add column email_visibility public.contact_visibility not null default 'hidden',
  add column phone_visibility public.contact_visibility not null default 'hidden';

-- Public channels for a published coach (for the profile page).
create or replace function public.coach_public_contact(coach uuid)
returns table (email text, phone text)
language sql stable security definer set search_path = ''
as $$
  select case when p.email_visibility = 'public' then p.contact_email end,
         case when p.phone_visibility = 'public' then p.contact_phone end
    from public.coach_private p
    join public.coaches c on c.id = p.coach_id and c.status = 'published'
   where p.coach_id = coach;
$$;
grant execute on function public.coach_public_contact(uuid) to anon, authenticated;

-- Channels a coach agreed to share with people who enquired. Requires the enquiry id and the
-- sender's email, and only works for 24 hours after the enquiry was sent.
create or replace function public.coach_contact_for_enquiry(enquiry uuid, sender_email text)
returns table (email text, phone text)
language sql stable security definer set search_path = ''
as $$
  select case when p.email_visibility in ('after_enquiry', 'public') then p.contact_email end,
         case when p.phone_visibility in ('after_enquiry', 'public') then p.contact_phone end
    from public.enquiries e
    join public.coaches c on c.id = e.coach_id and c.status = 'published'
    join public.coach_private p on p.coach_id = c.id
   where e.id = enquiry
     and lower(e.email) = lower(sender_email)
     and e.created_at > now() - interval '24 hours';
$$;
grant execute on function public.coach_contact_for_enquiry(uuid, text) to anon, authenticated;

-- ---------- enquiries: data minimisation + sender declaration ----------
-- Exact age replaced by an age band; the sender must be an adult (parent/guardian for minors).
alter table public.enquiries drop column athlete_age;
alter table public.enquiries
  add column athlete_age_band text check (athlete_age_band in ('under_12', '12_17', '18_plus')),
  add column sender_is_adult boolean not null default false,
  add column notice_version text,
  add column consented_at timestamptz;

drop policy "anyone can enquire to a published coach" on public.enquiries;
create policy "adults can enquire to a published coach"
  on public.enquiries for insert to anon, authenticated
  with check (
    sender_is_adult
    and notice_version is not null
    and exists (select 1 from public.coaches c where c.id = coach_id and c.status = 'published')
  );

create or replace function public.enquiries_consent_stamp()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.consented_at := now();
  return new;
end;
$$;
create trigger enquiries_consent_stamp before insert on public.enquiries
  for each row execute function public.enquiries_consent_stamp();
revoke execute on function public.enquiries_consent_stamp() from public, anon, authenticated;

-- ---------- audit log (who changed which coach profile, when) ----------
create table public.audit_log (
  id          bigint generated always as identity primary key,
  actor       uuid,
  action      text not null,
  table_name  text not null,
  record_id   uuid,
  changed     text[],
  created_at  timestamptz not null default now()
);
alter table public.audit_log enable row level security;
-- No policies: readable only from Supabase Studio / service role.

create or replace function public.audit_coaches()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  cols text[];
begin
  if tg_op = 'UPDATE' then
    select array_agg(n.key) into cols
      from jsonb_each(to_jsonb(new)) n
      join jsonb_each(to_jsonb(old)) o using (key)
     where n.value is distinct from o.value and n.key not in ('updated_at', 'search');
  end if;
  insert into public.audit_log (actor, action, table_name, record_id, changed)
  values (auth.uid(), lower(tg_op), tg_table_name, coalesce(new.id, old.id), cols);
  return coalesce(new, old);
end;
$$;
create trigger coaches_audit after insert or update or delete on public.coaches
  for each row execute function public.audit_coaches();
revoke execute on function public.audit_coaches() from public, anon, authenticated;

-- ---------- erase my account ----------
-- Removes the coach profile (cascades to private contact and enquiries) and the login itself.
-- Photos are removed by the app through the Storage API before this is called.
create or replace function public.delete_my_account()
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Sign in first.' using errcode = 'P0001';
  end if;
  delete from public.coaches where user_id = uid;
  delete from auth.users where id = uid;
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ---------- retention: purge what we no longer need ----------
create or replace function public.purge_expired_data()
returns void
language sql security definer set search_path = ''
as $$
  delete from public.enquiries         where created_at < now() - interval '24 months';
  delete from public.contact_messages  where created_at < now() - interval '12 months';
  delete from public.nominations       where created_at < now() - interval '12 months';
  delete from public.removal_requests  where created_at < now() - interval '24 months' and status <> 'open';
  delete from public.audit_log         where created_at < now() - interval '13 months';
  -- Consent records for erased accounts are kept 12 months as proof, then removed.
  delete from public.consent_log l
   where l.created_at < now() - interval '12 months'
     and not exists (select 1 from auth.users u where u.id = l.user_id);
$$;
revoke execute on function public.purge_expired_data() from public, anon, authenticated;

create extension if not exists pg_cron;
select cron.schedule('coachkhoj-purge-expired-data', '30 21 * * *', 'select public.purge_expired_data();');
