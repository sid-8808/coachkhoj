-- Coach names written in other scripts (coach-editable; CoachKhoj's transliterations fill the gaps in the app).
alter table public.coaches add column if not exists name_local jsonb not null default '{}'::jsonb;
alter table public.coaches drop constraint if exists coaches_name_local_object;
alter table public.coaches add constraint coaches_name_local_object check (jsonb_typeof(name_local) = 'object');
grant select (name_local) on public.coaches to anon, authenticated;
grant update (name_local) on public.coaches to authenticated;
-- trigger coaches_clean_name_local keeps only hi/mr/ta/te/kn/bn, trimmed, max 120 chars.
-- search_coaches now returns name_local and also matches names saved in other scripts.
