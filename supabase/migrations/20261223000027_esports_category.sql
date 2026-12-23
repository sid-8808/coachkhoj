-- Esports coaches: a separate category beside the Olympic sports (which stay the rule for "sports").

alter table public.sports add column category text not null default 'olympic' check (category in ('olympic', 'esports'));
insert into public.sports (slug, name, emoji, sort_order, category) values ('esports', 'Esports', '🎮', 900, 'esports')
on conflict (slug) do update set category = 'esports';

-- Titles a coach may list. Seeded with the Asian Games 2026 medal titles (plus BGMI, India's version of PUBG Mobile).
-- Admins can add titles registered as e-sports in India under the Online Gaming Act 2025.
create table public.esports_titles (
  slug       text primary key check (slug ~ '^[a-z0-9-]+$'),
  name       text not null,
  note       text,
  sort_order smallint not null default 100
);
alter table public.esports_titles enable row level security;
create policy "esports titles are public" on public.esports_titles for select to anon, authenticated using (true);
create policy "admins manage esports titles" on public.esports_titles for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

insert into public.esports_titles (slug, name, note, sort_order) values
  ('bgmi', 'BGMI (Battlegrounds Mobile India)', 'India''s version of PUBG Mobile (Asian Games title)', 10),
  ('league-of-legends', 'League of Legends', 'Asian Games 2026', 20),
  ('mobile-legends', 'Mobile Legends: Bang Bang', 'Asian Games 2026', 30),
  ('pokemon-unite', 'Pokémon Unite', 'Asian Games 2026', 40),
  ('efootball', 'eFootball', 'Asian Games 2026', 50),
  ('gran-turismo-7', 'Gran Turismo 7', 'Asian Games 2026', 60),
  ('street-fighter-6', 'Street Fighter 6', 'Asian Games 2026', 70),
  ('tekken-8', 'Tekken 8', 'Asian Games 2026', 80),
  ('king-of-fighters-xv', 'The King of Fighters XV', 'Asian Games 2026', 90),
  ('naraka-bladepoint', 'Naraka: Bladepoint', 'Asian Games 2026', 100),
  ('identity-v', 'Identity V', 'Asian Games 2026', 110),
  ('puyo-puyo-champions', 'Puyo Puyo Champions', 'Asian Games 2026', 120),
  ('honor-of-kings', 'Honor of Kings', 'Asian Games 2026', 130),
  ('pubg-mobile', 'PUBG Mobile', 'Asian Games 2026 (not available in India; see BGMI)', 140);

alter table public.coaches add column esports_titles text[] not null default '{}';

-- Keep only known titles, and only on esports profiles.
create or replace function public.coaches_esports_titles()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.sports s where s.id = new.sport_id and s.category = 'esports') then
    new.esports_titles := coalesce((select array_agg(t) from unnest(new.esports_titles) t
                                     where t in (select slug from public.esports_titles)), '{}');
  else
    new.esports_titles := '{}';
  end if;
  return new;
end $$;
create trigger coaches_esports_titles before insert or update of esports_titles, sport_id on public.coaches
  for each row execute function public.coaches_esports_titles();
revoke execute on function public.coaches_esports_titles() from public, anon, authenticated;

-- Public profile includes the sport's category.
create or replace function public.public_coach(p_slug text default null, p_id uuid default null, p_legacy integer default null)
returns jsonb
language sql stable security definer set search_path = '' as $$
  select (to_jsonb(c) - 'user_id' - 'search' - 'consent_at' - 'legacy_id' - 'source')
         || jsonb_build_object(
              'claimed', c.user_id is not null,
              'imported', c.source = 'imported',
              'sport', jsonb_build_object('slug', s.slug, 'name', s.name, 'category', s.category),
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

-- Sitemap lists only profiles with enough substance (pending change from 18 Dec, applied here).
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
