alter table public.posts
  add column if not exists audience text not null default 'all' check (audience in ('all','coaches','parents')),
  add column if not exists trending boolean not null default false,
  add column if not exists sources jsonb not null default '[]'::jsonb;
comment on column public.posts.trending is 'Guide written from a current news trend; shown with a TRENDING label for 30 days after publishing.';
create index if not exists posts_guide_audience on public.posts (kind, audience, published_at desc) where status = 'published';
