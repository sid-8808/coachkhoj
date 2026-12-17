-- Anti-scraping: the coaches table is no longer readable through the public API.
-- Public pages read coaches only through functions that return one coach (by slug/id) or one search page (max 60).

drop policy if exists "published coaches are public, owners see their own" on public.coaches;
create policy "owners see their own profile"
  on public.coaches for select to authenticated using (user_id = (select auth.uid()));
-- ("admins see all coaches" already exists.)

-- Search and Coach of the Day keep working for visitors.
alter function public.search_coaches(text, text, text, integer, integer, boolean) security definer;
alter function public.coach_of_the_day(date) security definer;

-- One published coach, without internal fields.
create or replace function public.public_coach(p_slug text default null, p_id uuid default null, p_legacy integer default null)
returns jsonb
language sql stable security definer set search_path = '' as $$
  select (to_jsonb(c) - 'user_id' - 'search' - 'consent_at' - 'legacy_id' - 'source')
         || jsonb_build_object(
              'claimed', c.user_id is not null,
              'imported', c.source = 'imported',
              'sport', jsonb_build_object('slug', s.slug, 'name', s.name),
              'city', case when ci.id is null then null
                           else jsonb_build_object('slug', ci.slug, 'name', ci.name, 'state', ci.state, 'country', ci.country) end)
    from public.coaches c
    join public.sports s on s.id = c.sport_id
    left join public.cities ci on ci.id = c.city_id
   where c.status = 'published'
     and ((p_slug is not null and c.slug = p_slug)
       or (p_id is not null and c.id = p_id)
       or (p_legacy is not null and c.legacy_id = p_legacy))
   limit 1
$$;

-- Slugs for the sitemap (already public there).
create or replace function public.published_coach_slugs()
returns table (slug text, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select c.slug, c.updated_at from public.coaches c where c.status = 'published'
$$;

-- Sport x city counts (the view reads coaches as the caller, so wrap it).
create or replace function public.sport_city_counts_list()
returns setof public.sport_city_counts
language sql stable security definer set search_path = '' as $$
  select * from public.sport_city_counts order by coaches desc
$$;

revoke execute on function public.public_coach(text, uuid, integer), public.published_coach_slugs(), public.sport_city_counts_list() from public;
grant execute on function public.public_coach(text, uuid, integer), public.published_coach_slugs(), public.sport_city_counts_list() to anon, authenticated;
