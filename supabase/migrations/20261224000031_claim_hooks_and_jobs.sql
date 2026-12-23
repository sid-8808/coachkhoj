-- 1. Held enquiries: unclaimed coaches' enquiries wait 90 days, then go.
-- 2. Profile view counts (daily totals only, no visitor data).
-- 3. Coaching jobs board with admin approval, and applications.

-- ---------- 1. Held enquiries ----------
-- ---------- 2. Profile views ----------
create table public.coach_views (
  coach_id uuid not null references public.coaches(id) on delete cascade,
  day      date not null default current_date,
  views    integer not null default 0,
  primary key (coach_id, day)
);
alter table public.coach_views enable row level security;
-- No direct access; functions below only.

create or replace function public.record_profile_view(p_coach uuid)
returns void language sql volatile security definer set search_path = '' as $$
  insert into public.coach_views (coach_id, day, views)
  select c.id, current_date, 1 from public.coaches c where c.id = p_coach and c.status = 'published'
  on conflict (coach_id, day) do update set views = public.coach_views.views + 1;
$$;
revoke execute on function public.record_profile_view(uuid) from public;
grant execute on function public.record_profile_view(uuid) to anon, authenticated;

-- Public claim prompt numbers for an unclaimed profile: 30-day views and waiting enquiries (counts only).
create or replace function public.claim_prompt_stats(p_coach uuid)
returns table (views_30d integer, waiting_enquiries integer)
language sql stable security definer set search_path = '' as $$
  select coalesce((select sum(v.views)::int from public.coach_views v where v.coach_id = c.id and v.day > current_date - 30), 0),
         (select count(*)::int from public.enquiries e where e.coach_id = c.id)
    from public.coaches c
   where c.id = p_coach and c.status = 'published' and c.user_id is null;
$$;
revoke execute on function public.claim_prompt_stats(uuid) from public;
grant execute on function public.claim_prompt_stats(uuid) to anon, authenticated;

-- For the coach's own dashboard: last 30 days by day.
create or replace function public.my_profile_views()
returns table (day date, views integer)
language sql stable security definer set search_path = '' as $$
  select d::date, coalesce(v.views, 0)
    from generate_series(current_date - 29, current_date, interval '1 day') d
    left join public.coach_views v
      on v.day = d::date and v.coach_id = (select id from public.coaches where user_id = auth.uid() limit 1)
   where auth.uid() is not null
   order by 1;
$$;
revoke execute on function public.my_profile_views() from public, anon;
grant execute on function public.my_profile_views() to authenticated;

-- ---------- 3. Jobs board ----------
create table public.jobs (
  id            uuid primary key default gen_random_uuid(),
  posted_by     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  org_name      text not null check (length(org_name) between 2 and 120),
  org_type      text not null check (org_type in ('school','academy','club','society','corporate','individual','other')),
  title         text not null check (length(title) between 4 and 120),
  sport_id      smallint references public.sports(id),
  city_id       integer references public.cities(id),
  area          text check (length(area) <= 120),
  employment    text not null check (employment in ('full_time','part_time','contract','one_off')),
  pay_min       integer check (pay_min is null or pay_min between 0 and 10000000),
  pay_max       integer check (pay_max is null or pay_max between 0 and 10000000),
  pay_unit      text not null default 'month' check (pay_unit in ('month','session','hour','event')),
  description   text not null check (length(description) between 30 and 4000),
  status        text not null default 'pending' check (status in ('pending','approved','rejected','closed')),
  moderation_note text check (length(moderation_note) <= 300),
  created_at    timestamptz not null default now(),
  approved_at   timestamptz,
  expires_at    timestamptz not null default now() + interval '60 days'
);
create index jobs_live on public.jobs (status, expires_at desc);
alter table public.jobs enable row level security;

create policy "approved jobs are public" on public.jobs for select to anon, authenticated
  using (status = 'approved' and expires_at > now());
create policy "posters see own jobs" on public.jobs for select to authenticated
  using (posted_by = (select auth.uid()));
create policy "staff see all jobs" on public.jobs for select to authenticated
  using ((select public.has_module('jobs')));
create policy "signed-in users post jobs" on public.jobs for insert to authenticated
  with check (posted_by = (select auth.uid()));
create policy "posters edit or close own jobs" on public.jobs for update to authenticated
  using (posted_by = (select auth.uid())) with check (posted_by = (select auth.uid()));
create policy "staff moderate jobs" on public.jobs for update to authenticated
  using ((select public.has_module('jobs'))) with check ((select public.has_module('jobs')));
create policy "posters or staff delete jobs" on public.jobs for delete to authenticated
  using (posted_by = (select auth.uid()) or (select public.has_module('jobs')));

-- New and edited posts by non-staff go (back) to pending; only staff approve.
create or replace function public.jobs_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if public.has_module('jobs') or public.is_privileged() then
    if new.status = 'approved' and (tg_op = 'INSERT' or old.status <> 'approved') then
      new.approved_at := now();
    end if;
    return new;
  end if;
  new.posted_by := coalesce(case when tg_op = 'UPDATE' then old.posted_by end, auth.uid());
  new.moderation_note := case when tg_op = 'UPDATE' then old.moderation_note end;
  if tg_op = 'INSERT' then
    new.status := 'pending';
    new.expires_at := now() + interval '60 days';
    new.approved_at := null;
  elsif new.status = 'closed' then
    null;  -- posters may close their own job
  else
    new.status := 'pending';
    new.approved_at := null;
    new.expires_at := old.expires_at;
  end if;
  return new;
end $$;
create trigger jobs_guard before insert or update on public.jobs for each row execute function public.jobs_guard();
revoke execute on function public.jobs_guard() from public, anon, authenticated;

create table public.job_applications (
  id          uuid primary key default gen_random_uuid(),
  job_id      uuid not null references public.jobs(id) on delete cascade,
  coach_id    uuid not null references public.coaches(id) on delete cascade,
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  message     text check (length(message) <= 1500),
  share_phone text check (share_phone is null or length(share_phone) <= 20),
  share_email text check (share_email is null or length(share_email) <= 200),
  created_at  timestamptz not null default now(),
  unique (job_id, coach_id)
);
alter table public.job_applications enable row level security;

create policy "coaches apply with own published profile" on public.job_applications for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.coaches c where c.id = coach_id and c.user_id = (select auth.uid()) and c.status = 'published')
    and exists (select 1 from public.jobs j where j.id = job_id and j.status = 'approved' and j.expires_at > now())
  );
create policy "applicants see own applications" on public.job_applications for select to authenticated
  using (user_id = (select auth.uid()));
create policy "posters see applications to their jobs" on public.job_applications for select to authenticated
  using (exists (select 1 from public.jobs j where j.id = job_id and j.posted_by = (select auth.uid())) or (select public.has_module('jobs')));
create policy "applicants withdraw" on public.job_applications for delete to authenticated
  using (user_id = (select auth.uid()));

-- Module switch for the admin roles grid (admins always pass has_module).
alter table public.role_permissions drop constraint role_permissions_module_check;
alter table public.role_permissions add constraint role_permissions_module_check check (module = any (array[
  'coach_dashboard','visitor_saved','visitor_enquiries','visitor_reviews','content','courses','national',
  'coaches','featured','proofs','reviews','inbox','settings','jobs']));
insert into public.role_permissions (role, module, allowed) values
  ('visitor','jobs',false),('coach','jobs',false),('editor','jobs',false),('moderator','jobs',true)
on conflict do nothing;

-- Retention (defined last so every table exists).
create or replace function public.purge_expired_data()
returns void language sql security definer set search_path = '' as $$
  delete from public.enquiries         where created_at < now() - interval '24 months';
  -- Held for a coach who never claimed: 90 days.
  delete from public.enquiries e
   where e.created_at < now() - interval '90 days'
     and exists (select 1 from public.coaches c where c.id = e.coach_id and c.user_id is null);
  delete from public.contact_messages  where created_at < now() - interval '12 months';
  delete from public.nominations       where created_at < now() - interval '12 months';
  delete from public.removal_requests  where created_at < now() - interval '24 months' and status <> 'open';
  delete from public.audit_log         where created_at < now() - interval '13 months';
  delete from public.consent_log l
   where l.created_at < now() - interval '12 months'
     and not exists (select 1 from auth.users u where u.id = l.user_id);
  delete from public.coach_views       where day < current_date - 400;
  delete from public.job_applications  where created_at < now() - interval '12 months';
  delete from public.jobs              where expires_at < now() - interval '6 months';
$$;
