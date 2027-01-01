-- Visual summary for guides and stories: key-point cards, stat, steps, do/avoid, timeline (rendered as our own graphics).
alter table public.posts add column if not exists visual jsonb;
