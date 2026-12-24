-- Pending: coach names in other scripts (coach-editable), searchable by local-script name.
-- See the apply_migration call "coach_name_local".
alter table public.coaches add column if not exists name_local jsonb not null default '{}'::jsonb;
