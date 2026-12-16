-- Coach stories (a kind of post) and the national coaches directory.

alter table public.posts
  add column kind text not null default 'guide' check (kind in ('guide', 'story')),
  add column subject_name text;
create index posts_kind_idx on public.posts (kind, published_at desc) where status = 'published';

-- Public directory of national team head coaches. Name, sport and team only: no contact details.
create table public.national_coaches (
  id            uuid primary key default gen_random_uuid(),
  sport_id      smallint not null references public.sports (id),
  team          text not null,               -- e.g. 'Men', 'Women', 'Men's freestyle', 'Recurve'
  role          text not null default 'Head coach',
  full_name     text not null,
  country       text not null default 'India',
  photo_url     text,                        -- only a photo the coach sends us themselves
  source_url    text,
  as_of         date not null default current_date,
  sort_order    smallint not null default 100,
  active        boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
alter table public.national_coaches enable row level security;
create policy "national coaches are public" on public.national_coaches
  for select to anon, authenticated using (active);
create trigger national_coaches_updated_at before update on public.national_coaches
  for each row execute function public.set_updated_at();
