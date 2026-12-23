-- Read helpers: coach rows aren't readable directly, so organisations and coaches read links through these.

create or replace function public.org_links(p_org uuid)
returns table (coach_id uuid, slug text, full_name text, role text, org_ok boolean, coach_ok boolean)
language sql stable security definer set search_path = '' as $$
  select oc.coach_id, c.slug, c.full_name, oc.role, oc.org_ok, oc.coach_ok
    from public.org_coaches oc join public.coaches c on c.id = oc.coach_id
   where oc.org_id = p_org and (public.is_org_member(p_org) or public.has_module('jobs'))
   order by oc.org_ok and oc.coach_ok, c.full_name;
$$;

create or replace function public.org_applications(p_org uuid)
returns table (id uuid, job_id uuid, message text, share_phone text, share_email text, created_at timestamptz, slug text, full_name text)
language sql stable security definer set search_path = '' as $$
  select a.id, a.job_id, a.message, a.share_phone, a.share_email, a.created_at, c.slug, c.full_name
    from public.job_applications a
    join public.jobs j on j.id = a.job_id and j.org_id = p_org
    join public.coaches c on c.id = a.coach_id
   where public.is_org_member(p_org) or public.has_module('jobs')
   order by a.created_at desc;
$$;

create or replace function public.my_org_links()
returns table (org_id uuid, slug text, name text, status text, role text, org_ok boolean, coach_ok boolean)
language sql stable security definer set search_path = '' as $$
  select o.id, o.slug, o.name, o.status, oc.role, oc.org_ok, oc.coach_ok
    from public.org_coaches oc
    join public.coaches c on c.id = oc.coach_id and c.user_id = auth.uid()
    join public.organisations o on o.id = oc.org_id
   order by o.name;
$$;

create or replace function public.my_applications()
returns table (id uuid, job_id uuid, title text, org_name text, org_slug text, job_status text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select a.id, a.job_id, j.title, o.name, o.slug, j.status, a.created_at
    from public.job_applications a
    join public.jobs j on j.id = a.job_id
    join public.organisations o on o.id = j.org_id
   where a.user_id = auth.uid()
   order by a.created_at desc;
$$;

-- Admin queues (staff only).
create or replace function public.jobs_queue()
returns table (id uuid, title text, description text, employment text, pay_min int, pay_max int, pay_unit text, status text,
               created_at timestamptz, org_id uuid, org_name text, org_slug text)
language sql stable security definer set search_path = '' as $$
  select j.id, j.title, j.description, j.employment, j.pay_min, j.pay_max, j.pay_unit, j.status, j.created_at, o.id, o.name, o.slug
    from public.jobs j join public.organisations o on o.id = j.org_id
   where public.has_module('jobs')
   order by (j.status = 'pending') desc, j.created_at desc limit 200;
$$;

revoke execute on function public.org_links(uuid), public.org_applications(uuid), public.my_org_links(), public.my_applications(), public.jobs_queue() from public, anon;
grant execute on function public.org_links(uuid), public.org_applications(uuid), public.my_org_links(), public.my_applications(), public.jobs_queue() to authenticated;

-- verified_orgs now also returns the id (coaches use it to ask to be listed).
drop function public.verified_orgs();
create function public.verified_orgs()
returns table (id uuid, slug text, name text, org_type text, logo_url text, city text, coaches int, open_jobs int, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select o.id, o.slug, o.name, o.org_type, o.logo_url, ci.name,
         (select count(*)::int from public.org_coaches oc join public.coaches c on c.id = oc.coach_id and c.status = 'published'
           where oc.org_id = o.id and oc.org_ok and oc.coach_ok),
         (select count(*)::int from public.jobs j where j.org_id = o.id and j.status = 'approved' and j.expires_at > now()),
         o.updated_at
    from public.organisations o left join public.cities ci on ci.id = o.city_id
   where o.status = 'verified' order by o.name;
$$;
revoke execute on function public.verified_orgs() from public;
grant execute on function public.verified_orgs() to anon, authenticated;
