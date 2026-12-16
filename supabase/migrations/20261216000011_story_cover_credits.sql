-- Optional coach cover photos on stories, added by an admin with a credit line.
alter table public.posts
  add column if not exists cover_credit text,
  add column if not exists cover_credit_url text;
comment on column public.posts.cover_url is 'Optional cover photo URL (Supabase story-covers bucket or upload.wikimedia.org). Only photos you have the right to use.';
comment on column public.posts.cover_credit is 'Credit line shown under the cover, e.g. "Photo: Jane Doe, CC BY-SA 4.0, via Wikimedia Commons"';
-- Public read bucket; no write policies, so uploads happen only from the Supabase dashboard.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('story-covers', 'story-covers', true, 3145728, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
