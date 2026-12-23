-- Academies a coach trains at (several allowed), plus a log of web-research edits for undo.
alter table public.coaches
  add column academies jsonb not null default '[]'::jsonb
    check (jsonb_typeof(academies) = 'array' and jsonb_array_length(academies) <= 15),
  add column playing_career text check (playing_career is null or length(playing_career) <= 300);

create table public.coach_enrichment_log (
  id         bigint generated always as identity primary key,
  coach_id   uuid not null references public.coaches(id) on delete cascade,
  before     jsonb not null,
  after      jsonb not null,
  sources    text[] not null default '{}',
  created_at timestamptz not null default now()
);
alter table public.coach_enrichment_log enable row level security;
create policy "admins read enrichment log" on public.coach_enrichment_log for select to authenticated
  using ((select public.is_admin()));
