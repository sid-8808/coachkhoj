-- Sitemap lists only profiles with enough substance; thin profiles stay visitable but are not indexed.
drop function public.published_coach_slugs();
create function public.published_coach_slugs()
returns table (slug text, updated_at timestamptz, indexable boolean)
language sql stable security definer set search_path = '' as $$
  select c.slug, c.updated_at,
         c.user_id is not null
         or (c.photo_url is not null and (coalesce(length(c.bio), 0) >= 150 or jsonb_array_length(c.achievements) >= 3))
    from public.coaches c where c.status = 'published'
$$;
revoke execute on function public.published_coach_slugs() from public;
grant execute on function public.published_coach_slugs() to anon, authenticated;
