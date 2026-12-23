-- Coach phone/email only for signed-in visitors, with a daily cap per account.
create table public.contact_reveals (
  user_id  uuid not null references auth.users(id) on delete cascade,
  coach_id uuid not null references public.coaches(id) on delete cascade,
  at       timestamptz not null default now()
);
create index contact_reveals_user_at on public.contact_reveals (user_id, at desc);
alter table public.contact_reveals enable row level security;
-- No policies: only the definer function below writes or reads it.

-- Anyone may learn whether a coach shares a phone or email (to show the button), never the values.
create or replace function public.coach_contact_available(coach uuid)
returns table (has_email boolean, has_phone boolean)
language sql stable security definer set search_path = '' as $$
  select p.email_visibility = 'public' and p.contact_email is not null,
         p.phone_visibility = 'public' and p.contact_phone is not null
    from public.coach_private p
    join public.coaches c on c.id = p.coach_id and c.status = 'published'
   where p.coach_id = coach;
$$;
revoke execute on function public.coach_contact_available(uuid) from public;
grant execute on function public.coach_contact_available(uuid) to anon, authenticated;

-- The values: signed-in users only, 40 different coaches a day each.
drop function public.coach_public_contact(uuid);
create function public.coach_public_contact(coach uuid)
returns table (email text, phone text, limited boolean)
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  n int;
begin
  if uid is null then
    return;
  end if;
  select count(distinct r.coach_id) into n from public.contact_reveals r
   where r.user_id = uid and r.at > now() - interval '1 day' and r.coach_id <> coach;
  if n >= 40 then
    return query select null::text, null::text, true;
    return;
  end if;
  if not exists (select 1 from public.coaches c where c.id = coach and c.status = 'published') then
    return;
  end if;
  insert into public.contact_reveals (user_id, coach_id) values (uid, coach);
  return query
    select case when p.email_visibility = 'public' then p.contact_email end,
           case when p.phone_visibility = 'public' then p.contact_phone end,
           false
      from public.coach_private p
      join public.coaches c on c.id = p.coach_id and c.status = 'published'
     where p.coach_id = coach;
end $$;
revoke execute on function public.coach_public_contact(uuid) from public, anon;
grant execute on function public.coach_public_contact(uuid) to authenticated;

-- Keep the reveal log for 30 days only (matches the privacy notice).
create or replace function public.purge_contact_reveals()
returns void language sql security definer set search_path = '' as $$
  delete from public.contact_reveals where at < now() - interval '30 days';
$$;
revoke execute on function public.purge_contact_reveals() from public, anon, authenticated;
select cron.schedule('purge-contact-reveals', '23 2 * * *', 'select public.purge_contact_reveals()');
