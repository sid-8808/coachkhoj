-- Job details (pay, sports, posts, description, links) are for coaches only.

-- Who is asking: login | not_coach | no_profile | unpublished | ok | staff
create or replace function public.coach_job_access()
returns text language plpgsql stable security definer set search_path = '' as $$
declare st text; r text;
begin
  if auth.uid() is null then return 'login'; end if;
  if public.has_module('jobs') then return 'staff'; end if;
  select role into r from public.user_roles where user_id = auth.uid();
  select c.status::text into st from public.coaches c where c.user_id = auth.uid() limit 1;
  if st is null and r is distinct from 'coach' then return 'not_coach'; end if;
  if st is null then return 'no_profile'; end if;
  if st <> 'published' then return 'unpublished'; end if;
  return 'ok';
end $$;
revoke execute on function public.coach_job_access() from public, anon;
grant execute on function public.coach_job_access() to authenticated;

-- Government / school listings: only the summary is public.
revoke select on public.gov_vacancies from anon, authenticated;
grant select (id, kind, rolling, title, body, location, opens_on, closes_on, created_at) on public.gov_vacancies to anon, authenticated;

drop function public.vacancy_links(uuid);
create function public.vacancy_details(p_id uuid)
returns table (status text, sports text, posts int, pay text, note text, apply_url text, source_url text)
language plpgsql stable security definer set search_path = '' as $$
declare a text := public.coach_job_access();
begin
  if a not in ('ok','staff') then
    return query select a, null::text, null::int, null::text, null::text, null::text, null::text; return;
  end if;
  return query select 'ok'::text, v.sports, v.posts, v.pay, v.note, v.apply_url, v.source_url
    from public.gov_vacancies v where v.id = p_id and v.closes_on >= (now() at time zone 'Asia/Kolkata')::date;
end $$;
revoke execute on function public.vacancy_details(uuid) from public, anon;
grant execute on function public.vacancy_details(uuid) to authenticated;

-- Organisation jobs: public summary without pay or description.
drop function public.open_jobs();
create function public.open_jobs()
returns table (id uuid, title text, employment text, area text, created_at timestamptz, expires_at timestamptz,
               sport text, sport_slug text, city text, org_slug text, org_name text, org_logo text, org_type text)
language sql stable security definer set search_path = '' as $$
  select j.id, j.title, j.employment, j.area, j.created_at, j.expires_at, s.name, s.slug, ci.name, o.slug, o.name, o.logo_url, o.org_type
    from public.jobs j join public.organisations o on o.id = j.org_id and o.status = 'verified'
    left join public.sports s on s.id = j.sport_id left join public.cities ci on ci.id = j.city_id
   where j.status = 'approved' and j.expires_at > now()
   order by j.approved_at desc nulls last limit 200;
$$;
revoke execute on function public.open_jobs() from public;
grant execute on function public.open_jobs() to anon, authenticated;

create or replace function public.public_job(p_id uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', j.id, 'title', j.title, 'employment', j.employment, 'area', j.area,
           'created_at', j.created_at, 'expires_at', j.expires_at, 'sport', s.name, 'sport_slug', s.slug, 'city', ci.name,
           'org', jsonb_build_object('slug', o.slug, 'name', o.name, 'logo_url', o.logo_url, 'org_type', o.org_type))
    from public.jobs j join public.organisations o on o.id = j.org_id and o.status = 'verified'
    left join public.sports s on s.id = j.sport_id left join public.cities ci on ci.id = j.city_id
   where j.id = p_id and j.status = 'approved' and j.expires_at > now();
$$;

create or replace function public.job_details(p_id uuid)
returns table (status text, description text, pay_min int, pay_max int, pay_unit text)
language plpgsql stable security definer set search_path = '' as $$
declare a text := public.coach_job_access();
begin
  if a not in ('ok','staff') then
    return query select a, null::text, null::int, null::int, null::text; return;
  end if;
  return query select 'ok'::text, j.description, j.pay_min, j.pay_max, j.pay_unit
    from public.jobs j join public.organisations o on o.id = j.org_id and o.status = 'verified'
   where j.id = p_id and j.status = 'approved' and j.expires_at > now();
end $$;
revoke execute on function public.job_details(uuid) from public, anon;
grant execute on function public.job_details(uuid) to authenticated;

-- Approved jobs are no longer readable row-by-row by every signed-in user.
drop policy "signed-in see approved jobs" on public.jobs;

-- Applying needs the job to be open; the check runs with definer rights now that rows aren't readable.
create or replace function public.is_open_job(p_job uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.jobs j where j.id = p_job and j.status = 'approved' and j.expires_at > now());
$$;
revoke execute on function public.is_open_job(uuid) from public, anon;
grant execute on function public.is_open_job(uuid) to authenticated;
drop policy "coaches apply with own published profile" on public.job_applications;
create policy "coaches apply with own published profile" on public.job_applications for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.coaches c where c.id = coach_id and c.user_id = (select auth.uid()) and c.status = 'published')
    and (select public.is_open_job(job_id))
  );

-- Organisation page: list jobs without pay.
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
    'jobs', coalesce((select jsonb_agg(jsonb_build_object('id', j.id, 'title', j.title, 'employment', j.employment, 'created_at', j.created_at) order by j.created_at desc)
                from public.jobs j where j.org_id = o.id and j.status = 'approved' and j.expires_at > now()), '[]'))
    from public.organisations o where o.slug = p_slug and o.status = 'verified';
$$;
