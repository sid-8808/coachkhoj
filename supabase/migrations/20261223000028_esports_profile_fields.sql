-- Esports profile fields: peak rank per game, specialties, hours coached,
-- and a public directory feed for /esports-coaches.

alter table public.coaches
  add column esports_ranks jsonb not null default '{}'::jsonb,
  add column esports_specialties text[] not null default '{}',
  add column hours_coached integer check (hours_coached is null or hours_coached between 0 and 100000);

create or replace function public.coaches_esports_titles()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  allowed_specs constant text[] := array['vod-review','aim','game-sense','igl','team','mental','beginners','pro-pathway'];
begin
  if exists (select 1 from public.sports s where s.id = new.sport_id and s.category = 'esports') then
    new.esports_titles := coalesce((select array_agg(t) from unnest(new.esports_titles) t
                                     where t in (select slug from public.esports_titles)), '{}');
    -- Ranks: only for games the coach lists, short plain text.
    new.esports_ranks := coalesce((
      select jsonb_object_agg(k, left(btrim(v), 40))
        from jsonb_each_text(coalesce(new.esports_ranks, '{}'::jsonb)) as e(k, v)
       where k = any(new.esports_titles) and btrim(v) <> ''), '{}'::jsonb);
    new.esports_specialties := coalesce((select array_agg(distinct s) from unnest(new.esports_specialties) s
                                          where s = any(allowed_specs)), '{}');
  else
    new.esports_titles := '{}';
    new.esports_ranks := '{}'::jsonb;
    new.esports_specialties := '{}';
    new.hours_coached := null;
  end if;
  return new;
end $$;

drop trigger coaches_esports_titles on public.coaches;
create trigger coaches_esports_titles
  before insert or update of esports_titles, esports_ranks, esports_specialties, hours_coached, sport_id on public.coaches
  for each row execute function public.coaches_esports_titles();

-- Public feed for the esports directory: published esports coaches only, card fields only.
create or replace function public.esports_coaches()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(x order by (x->>'verified')::boolean desc, (x->>'claimed')::boolean desc, x->>'published_at' desc), '[]'::jsonb)
    from (
      select jsonb_build_object(
               'id', c.id, 'slug', c.slug, 'full_name', c.full_name, 'headline', c.headline,
               'bio', left(c.bio, 240), 'photo_url', c.photo_url, 'languages', c.languages,
               'years_experience', c.years_experience, 'fee_min', c.fee_min, 'fee_max', c.fee_max,
               'fee_unit', c.fee_unit, 'verified', c.verified, 'claimed', c.user_id is not null,
               'esports_titles', c.esports_titles, 'esports_ranks', c.esports_ranks,
               'esports_specialties', c.esports_specialties, 'hours_coached', c.hours_coached,
               'training_modes', c.training_modes, 'published_at', c.published_at,
               'city', ci.name,
               'rating', r.avg, 'reviews', coalesce(r.n, 0)) as x
        from public.coaches c
        join public.sports s on s.id = c.sport_id and s.category = 'esports'
        left join public.cities ci on ci.id = c.city_id
        left join lateral (select round(avg(rating)::numeric, 1) as avg, count(*) as n
                             from public.reviews rv where rv.coach_id = c.id and rv.status = 'approved') r on true
       where c.status = 'published'
       limit 300
    ) q
$$;
revoke execute on function public.esports_coaches() from public;
grant execute on function public.esports_coaches() to anon, authenticated;
