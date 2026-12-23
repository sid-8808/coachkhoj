-- Organisation pages (schools, academies, clubs…): admin-verified before they go public or post jobs.
-- "Coaches at this organisation" needs both the organisation and the coach to agree.

create table public.organisations (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]{3,80}$'),
  name        text not null check (length(name) between 2 and 120),
  org_type    text not null check (org_type in ('school','academy','club','society','corporate','federation','other')),
  about       text check (length(about) <= 4000),
  city_id     integer references public.cities(id),
  area        text check (length(area) <= 120),
  website_url text check (website_url is null or website_url ~* '^https?://'),
  logo_url    text check (logo_url is null or length(logo_url) <= 500),
  founded_year smallint check (founded_year is null or founded_year between 1800 and 2100),
  sport_ids   smallint[] not null default '{}',
  status      text not null default 'pending' check (status in ('pending','verified','rejected','suspended')),
  -- Verification (never public)
  rep_name    text not null check (length(rep_name) between 2 and 120),
  rep_role    text not null check (length(rep_role) between 2 and 80),
  rep_email   text not null check (rep_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  rep_phone   text check (rep_phone is null or length(rep_phone) <= 20),
  proof_path  text check (proof_path is null or length(proof_path) <= 300),
  moderation_note text check (length(moderation_note) <= 300),
  created_by  uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  verified_at timestamptz
);
alter table public.organisations enable row level security;

create table public.org_members (
  org_id  uuid not null references public.organisations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role    text not null default 'owner' check (role in ('owner','admin')),
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);
alter table public.org_members enable row level security;

create or replace function public.is_org_member(p_org uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.org_members m where m.org_id = p_org and m.user_id = auth.uid());
$$;
revoke execute on function public.is_org_member(uuid) from public;
grant execute on function public.is_org_member(uuid) to anon, authenticated;

-- Organisations: public sees verified only (verification fields are never selected publicly; see public_org()).
create policy "members and staff see organisation" on public.organisations for select to authenticated
  using ((select public.is_org_member(id)) or (select public.has_module('jobs')));
create policy "signed-in users create organisation" on public.organisations for insert to authenticated
  with check (created_by = (select auth.uid()));
create policy "members edit organisation" on public.organisations for update to authenticated
  using ((select public.is_org_member(id))) with check ((select public.is_org_member(id)));
create policy "staff verify organisations" on public.organisations for update to authenticated
  using ((select public.has_module('jobs'))) with check ((select public.has_module('jobs')));

create policy "members see members" on public.org_members for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_org_member(org_id)) or (select public.has_module('jobs')));

-- Creator becomes owner; non-staff cannot verify; editing identity sends a verified org back to pending.
create or replace function public.organisations_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := now();
  if public.has_module('jobs') or public.is_privileged() then
    if new.status = 'verified' and (tg_op = 'INSERT' or old.status <> 'verified') then new.verified_at := now(); end if;
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.created_by := auth.uid();
    new.status := 'pending';
    new.verified_at := null;
    new.moderation_note := null;
  else
    new.created_by := old.created_by;
    new.moderation_note := old.moderation_note;
    new.verified_at := old.verified_at;
    if old.status = 'suspended' then
      new.status := 'suspended';
    elsif new.name is distinct from old.name or new.rep_email is distinct from old.rep_email
       or new.proof_path is distinct from old.proof_path or old.status = 'rejected' then
      new.status := 'pending';
      new.verified_at := null;
    else
      new.status := old.status;
    end if;
  end if;
  return new;
end $$;
create trigger organisations_guard before insert or update on public.organisations
  for each row execute function public.organisations_guard();

create or replace function public.organisations_owner()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.org_members (org_id, user_id, role) values (new.id, new.created_by, 'owner') on conflict do nothing;
  return new;
end $$;
create trigger organisations_owner after insert on public.organisations
  for each row execute function public.organisations_owner();
revoke execute on function public.organisations_guard(), public.organisations_owner() from public, anon, authenticated;

-- Coaches at an organisation: both sides must agree.
create table public.org_coaches (
  org_id      uuid not null references public.organisations(id) on delete cascade,
  coach_id    uuid not null references public.coaches(id) on delete cascade,
  role        text check (role is null or length(role) <= 60),
  org_ok      boolean not null default false,
  coach_ok    boolean not null default false,
  created_at  timestamptz not null default now(),
  primary key (org_id, coach_id)
);
alter table public.org_coaches enable row level security;

create or replace function public.is_coach_owner(p_coach uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.coaches c where c.id = p_coach and c.user_id = auth.uid());
$$;
revoke execute on function public.is_coach_owner(uuid) from public;
grant execute on function public.is_coach_owner(uuid) to authenticated;

create policy "both sides see links" on public.org_coaches for select to authenticated
  using ((select public.is_org_member(org_id)) or (select public.is_coach_owner(coach_id)) or (select public.has_module('jobs')));
create policy "either side proposes" on public.org_coaches for insert to authenticated
  with check ((select public.is_org_member(org_id)) or (select public.is_coach_owner(coach_id)));
create policy "either side updates" on public.org_coaches for update to authenticated
  using ((select public.is_org_member(org_id)) or (select public.is_coach_owner(coach_id)))
  with check ((select public.is_org_member(org_id)) or (select public.is_coach_owner(coach_id)));
create policy "either side removes" on public.org_coaches for delete to authenticated
  using ((select public.is_org_member(org_id)) or (select public.is_coach_owner(coach_id)) or (select public.has_module('jobs')));

-- Each side can only set its own agreement flag.
create or replace function public.org_coaches_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare is_org boolean := public.is_org_member(new.org_id); is_coach boolean := public.is_coach_owner(new.coach_id);
begin
  if public.is_privileged() then return new; end if;
  if tg_op = 'INSERT' then
    new.org_ok := is_org; new.coach_ok := is_coach;
  else
    if not is_org then new.org_ok := old.org_ok; end if;
    if not is_coach then new.coach_ok := old.coach_ok; end if;
    if not is_org then new.role := old.role; end if;
  end if;
  return new;
end $$;
create trigger org_coaches_guard before insert or update on public.org_coaches
  for each row execute function public.org_coaches_guard();
revoke execute on function public.org_coaches_guard() from public, anon, authenticated;

-- Jobs now belong to a verified organisation, posted by one of its members.
delete from public.jobs;  -- none exist yet
alter table public.jobs add column org_id uuid not null references public.organisations(id) on delete cascade;
alter table public.jobs drop column org_name, drop column org_type;
drop policy "signed-in users post jobs" on public.jobs;
create policy "verified organisations post jobs" on public.jobs for insert to authenticated
  with check (posted_by = (select auth.uid())
    and (select public.is_org_member(org_id))
    and exists (select 1 from public.organisations o where o.id = org_id and o.status = 'verified'));
drop policy "posters edit or close own jobs" on public.jobs;
create policy "org members edit or close jobs" on public.jobs for update to authenticated
  using ((select public.is_org_member(org_id))) with check ((select public.is_org_member(org_id)));
drop policy "posters see own jobs" on public.jobs;
create policy "org members see their jobs" on public.jobs for select to authenticated
  using ((select public.is_org_member(org_id)));
drop policy "posters see applications to their jobs" on public.job_applications;
create policy "org members see applications" on public.job_applications for select to authenticated
  using (exists (select 1 from public.jobs j where j.id = job_id and (select public.is_org_member(j.org_id))) or (select public.has_module('jobs')));
drop policy "posters or staff delete jobs" on public.jobs;
create policy "org members or staff delete jobs" on public.jobs for delete to authenticated
  using ((select public.is_org_member(org_id)) or (select public.has_module('jobs')));

-- Public organisation page (verified only, no verification fields).
create or replace function public.public_org(p_slug text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', o.id, 'slug', o.slug, 'name', o.name, 'org_type', o.org_type, 'about', o.about,
    'area', o.area, 'website_url', o.website_url, 'logo_url', o.logo_url, 'founded_year', o.founded_year,
    'verified_at', o.verified_at,
    'city', (select jsonb_build_object('slug', ci.slug, 'name', ci.name, 'state', ci.state) from public.cities ci where ci.id = o.city_id),
    'sports', coalesce((select jsonb_agg(jsonb_build_object('slug', s.slug, 'name', s.name) order by s.name) from public.sports s where s.id = any(o.sport_ids)), '[]'),
    'coaches', coalesce((select jsonb_agg(jsonb_build_object('slug', c.slug, 'full_name', c.full_name, 'photo_url', c.photo_url,
                  'role', oc.role, 'sport', s.name, 'verified', c.verified) order by c.full_name)
                from public.org_coaches oc join public.coaches c on c.id = oc.coach_id and c.status = 'published'
                left join public.sports s on s.id = c.sport_id
               where oc.org_id = o.id and oc.org_ok and oc.coach_ok), '[]'),
    'jobs', coalesce((select jsonb_agg(jsonb_build_object('id', j.id, 'title', j.title, 'employment', j.employment,
                  'pay_min', j.pay_min, 'pay_max', j.pay_max, 'pay_unit', j.pay_unit, 'created_at', j.created_at) order by j.created_at desc)
                from public.jobs j where j.org_id = o.id and j.status = 'approved' and j.expires_at > now()), '[]'))
    from public.organisations o where o.slug = p_slug and o.status = 'verified';
$$;
revoke execute on function public.public_org(text) from public;
grant execute on function public.public_org(text) to anon, authenticated;

create or replace function public.verified_orgs()
returns table (slug text, name text, org_type text, logo_url text, city text, coaches int, open_jobs int, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select o.slug, o.name, o.org_type, o.logo_url, ci.name,
         (select count(*)::int from public.org_coaches oc join public.coaches c on c.id = oc.coach_id and c.status = 'published'
           where oc.org_id = o.id and oc.org_ok and oc.coach_ok),
         (select count(*)::int from public.jobs j where j.org_id = o.id and j.status = 'approved' and j.expires_at > now()),
         o.updated_at
    from public.organisations o left join public.cities ci on ci.id = o.city_id
   where o.status = 'verified' order by o.name;
$$;
revoke execute on function public.verified_orgs() from public;
grant execute on function public.verified_orgs() to anon, authenticated;

-- Organisations a coach is confirmed at (for the coach's profile).
create or replace function public.coach_orgs(p_coach uuid)
returns table (slug text, name text, logo_url text, role text)
language sql stable security definer set search_path = '' as $$
  select o.slug, o.name, o.logo_url, oc.role from public.org_coaches oc
    join public.organisations o on o.id = oc.org_id and o.status = 'verified'
   where oc.coach_id = p_coach and oc.org_ok and oc.coach_ok order by o.name;
$$;
revoke execute on function public.coach_orgs(uuid) from public;
grant execute on function public.coach_orgs(uuid) to anon, authenticated;

-- Public job feed with the organisation's name.
create or replace function public.open_jobs()
returns table (id uuid, title text, employment text, pay_min int, pay_max int, pay_unit text, area text, description text,
               created_at timestamptz, expires_at timestamptz, sport text, sport_slug text, city text, org_slug text, org_name text, org_logo text, org_type text)
language sql stable security definer set search_path = '' as $$
  select j.id, j.title, j.employment, j.pay_min, j.pay_max, j.pay_unit, j.area, j.description, j.created_at, j.expires_at,
         s.name, s.slug, ci.name, o.slug, o.name, o.logo_url, o.org_type
    from public.jobs j join public.organisations o on o.id = j.org_id and o.status = 'verified'
    left join public.sports s on s.id = j.sport_id left join public.cities ci on ci.id = j.city_id
   where j.status = 'approved' and j.expires_at > now()
   order by j.approved_at desc nulls last limit 200;
$$;
revoke execute on function public.open_jobs() from public;
grant execute on function public.open_jobs() to anon, authenticated;
-- Raw jobs rows stay readable to the public only via open_jobs()/public_org().
drop policy "approved jobs are public" on public.jobs;
create policy "signed-in see approved jobs" on public.jobs for select to authenticated
  using (status = 'approved' and expires_at > now());

-- Proof documents: private bucket, uploader's folder; only staff read others'.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('org-proofs', 'org-proofs', false, 5242880, array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy "reps upload org proofs" on storage.objects for insert to authenticated
  with check (bucket_id = 'org-proofs' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "reps and staff read org proofs" on storage.objects for select to authenticated
  using (bucket_id = 'org-proofs' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.has_module('jobs'))));
create policy "reps and staff delete org proofs" on storage.objects for delete to authenticated
  using (bucket_id = 'org-proofs' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.has_module('jobs'))));

-- Retention: rejected organisations' verification data after 12 months.
create or replace function public.purge_rejected_orgs()
returns void language sql security definer set search_path = '' as $$
  delete from public.organisations where status = 'rejected' and updated_at < now() - interval '12 months';
$$;
revoke execute on function public.purge_rejected_orgs() from public, anon, authenticated;
select cron.schedule('purge-rejected-orgs', '41 2 * * 0', 'select public.purge_rejected_orgs()');

create or replace function public.public_job(p_id uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', j.id, 'title', j.title, 'employment', j.employment, 'pay_min', j.pay_min, 'pay_max', j.pay_max,
           'pay_unit', j.pay_unit, 'area', j.area, 'description', j.description, 'created_at', j.created_at, 'expires_at', j.expires_at,
           'sport', s.name, 'sport_slug', s.slug, 'city', ci.name,
           'org', jsonb_build_object('slug', o.slug, 'name', o.name, 'logo_url', o.logo_url, 'org_type', o.org_type))
    from public.jobs j join public.organisations o on o.id = j.org_id and o.status = 'verified'
    left join public.sports s on s.id = j.sport_id left join public.cities ci on ci.id = j.city_id
   where j.id = p_id and j.status = 'approved' and j.expires_at > now();
$$;
revoke execute on function public.public_job(uuid) from public;
grant execute on function public.public_job(uuid) to anon, authenticated;
