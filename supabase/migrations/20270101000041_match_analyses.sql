-- Match analysis for coaches: Premier League and Indian Super League breakdowns.
-- All text is written by CoachKhoj in its own words; only match facts come from public sources (listed per row).

create table public.match_analyses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,120}$'),
  league text not null check (league in ('epl', 'isl')),
  season text not null,
  matchday text,
  played_on date not null,
  venue text,
  home_team text not null,
  away_team text not null,
  home_score int not null check (home_score between 0 and 30),
  away_score int not null check (away_score between 0 and 30),
  home_coach text,
  away_coach text,
  featured boolean not null default false,
  headline text not null,
  summary text not null,                           -- 2-3 plain sentences
  stats jsonb not null default '[]'::jsonb,         -- [{label, home, away}]
  timeline jsonb not null default '[]'::jsonb,      -- [{minute, side: home|away, type: goal|pen|red|sub|note, text}]
  sections jsonb not null default '[]'::jsonb,      -- [{title, body_md, diagram?: {caption, players, arrows, zones}}]
  takeaways jsonb not null default '[]'::jsonb,     -- ["lesson for Indian coaches", ...]
  drill jsonb,                                      -- {name, age, setup, how, coaching_points: []}
  sources jsonb not null default '[]'::jsonb,       -- [{name, url}]
  status text not null default 'published' check (status in ('draft', 'published')),
  published_at timestamptz default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index match_analyses_list on public.match_analyses (status, played_on desc);

create trigger match_analyses_touch before update on public.match_analyses
  for each row execute function public.set_updated_at();

alter table public.match_analyses enable row level security;

create policy "published match analyses are public" on public.match_analyses for select to anon, authenticated
  using (status = 'published' or (select public.has_module('content')));
create policy "editors manage match analyses" on public.match_analyses for all to authenticated
  using ((select public.has_module('content'))) with check ((select public.has_module('content')));

grant select on public.match_analyses to anon, authenticated;
grant insert, update, delete on public.match_analyses to authenticated;
