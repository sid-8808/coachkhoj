-- CoachKhoj core schema
-- Consent-first: no coach profile is public until its owner publishes it.

create extension if not exists pg_trgm with schema extensions;

-- ---------- reference data ----------
create table public.sports (
  id          smallserial primary key,
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name        text not null,
  emoji       text,
  sort_order  smallint not null default 100
);

create table public.cities (
  id        serial primary key,
  slug      text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name      text not null,
  state     text,
  country   text not null default 'India',
  lat       double precision,
  lng       double precision
);

-- ---------- coaches ----------
create type public.coach_status as enum ('draft', 'published', 'suspended');
create type public.coach_source as enum ('self', 'invited', 'imported');

create table public.coaches (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid unique references auth.users (id) on delete set null,
  slug              text not null unique check (slug ~ '^[a-z0-9-]+$'),
  full_name         text not null check (char_length(full_name) between 2 and 120),
  headline          text check (char_length(headline) <= 160),
  bio               text check (char_length(bio) <= 5000),
  sport_id          smallint not null references public.sports (id),
  other_sport_ids   smallint[] not null default '{}',
  city_id           integer references public.cities (id),
  area              text check (char_length(area) <= 120),
  languages         text[] not null default '{}',
  years_experience  smallint check (years_experience between 0 and 70),
  certifications    jsonb not null default '[]'::jsonb,   -- [{title, issuer, year}]
  achievements      jsonb not null default '[]'::jsonb,   -- [{year, title, source_url}]
  fee_min           integer check (fee_min >= 0),
  fee_max           integer check (fee_max >= 0),
  fee_unit          text not null default 'month' check (fee_unit in ('session', 'month', 'hour')),
  currency          text not null default 'INR',
  training_modes    text[] not null default '{}',          -- private, group, online, camp
  age_groups        text[] not null default '{}',          -- kids, teens, adults, pro
  photo_url         text,
  website_url       text,
  instagram_url     text,
  youtube_url       text,
  linkedin_url      text,
  status            public.coach_status not null default 'draft',
  source            public.coach_source not null default 'self',
  verified          boolean not null default false,
  featured_opt_in   boolean not null default true,
  consent_at        timestamptz,
  published_at      timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  search            tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(full_name, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(headline, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(area, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(bio, '')), 'C')
  ) stored,
  constraint fee_range check (fee_max is null or fee_min is null or fee_max >= fee_min)
);

create index coaches_sport_city_idx on public.coaches (sport_id, city_id) where status = 'published';
create index coaches_city_idx on public.coaches (city_id) where status = 'published';
create index coaches_search_idx on public.coaches using gin (search);
create index coaches_name_trgm_idx on public.coaches using gin (full_name extensions.gin_trgm_ops);

-- Claim links for invited/imported profiles. No policies: only security-definer code reads it.
create table public.coach_claims (
  coach_id    uuid primary key references public.coaches (id) on delete cascade,
  token       uuid not null unique default gen_random_uuid(),
  created_at  timestamptz not null default now()
);

-- Private contact details: never exposed through the public coaches table.
create table public.coach_private (
  coach_id       uuid primary key references public.coaches (id) on delete cascade,
  contact_email  text,
  contact_phone  text,
  updated_at     timestamptz not null default now()
);

-- ---------- enquiries ----------
create type public.enquiry_status as enum ('new', 'replied', 'closed');

create table public.enquiries (
  id           uuid primary key default gen_random_uuid(),
  coach_id     uuid not null references public.coaches (id) on delete cascade,
  name         text not null check (char_length(name) between 2 and 100),
  email        text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone        text check (char_length(phone) <= 20),
  athlete_age  smallint check (athlete_age between 3 and 99),
  message      text not null check (char_length(message) between 10 and 2000),
  status       public.enquiry_status not null default 'new',
  created_at   timestamptz not null default now()
);
create index enquiries_coach_idx on public.enquiries (coach_id, created_at desc);
create index enquiries_email_idx on public.enquiries (lower(email), created_at desc);

-- ---------- Coach of the Day ----------
create table public.featured_coaches (
  feature_date  date primary key,
  coach_id      uuid not null references public.coaches (id) on delete cascade,
  story_md      text,
  approved      boolean not null default false,
  created_at    timestamptz not null default now()
);

-- ---------- blog ----------
create table public.posts (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title         text not null,
  excerpt       text,
  body_md       text not null,
  cover_url     text,
  sport_id      smallint references public.sports (id),
  author_name   text not null default 'CoachKhoj',
  status        text not null default 'draft' check (status in ('draft', 'published')),
  published_at  timestamptz,
  updated_at    timestamptz not null default now()
);
create index posts_published_idx on public.posts (published_at desc) where status = 'published';

-- ---------- inbound forms ----------
create table public.nominations (
  id               uuid primary key default gen_random_uuid(),
  coach_name       text not null check (char_length(coach_name) between 2 and 120),
  sport            text not null check (char_length(sport) <= 60),
  city             text check (char_length(city) <= 80),
  reason           text check (char_length(reason) <= 1000),
  public_link      text check (char_length(public_link) <= 500),
  nominator_email  text check (char_length(nominator_email) <= 200),
  created_at       timestamptz not null default now()
);

create table public.removal_requests (
  id          uuid primary key default gen_random_uuid(),
  page_url    text not null check (char_length(page_url) <= 500),
  name        text not null check (char_length(name) <= 120),
  email       text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  reason      text check (char_length(reason) <= 2000),
  status      text not null default 'open' check (status in ('open', 'done', 'rejected')),
  created_at  timestamptz not null default now()
);

create table public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) <= 120),
  email       text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  message     text not null check (char_length(message) between 5 and 3000),
  created_at  timestamptz not null default now()
);

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
