-- CMS: admin write access to site content, inbox "handled" markers, site settings, public media bucket.

-- Content tables: admins can read everything (incl. drafts) and write.
do $$
declare t text;
begin
  foreach t in array array['posts','learning_resources','national_coaches','featured_coaches'] loop
    execute format('create policy "admins manage %1$s" on public.%1$I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Coaches: admins can see all profiles and moderate them (guard still protects slugs/badges; audit trigger logs changes).
create policy "admins see all coaches" on public.coaches for select to authenticated using (public.is_admin());
create policy "admins moderate coaches" on public.coaches for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Inbox: admins read and mark handled.
alter table public.contact_messages add column handled_at timestamptz;
alter table public.nominations add column handled_at timestamptz;
do $$
declare t text;
begin
  foreach t in array array['contact_messages','nominations','removal_requests'] loop
    execute format('create policy "admins read %1$s" on public.%1$I for select to authenticated using (public.is_admin())', t);
    execute format('create policy "admins update %1$s" on public.%1$I for update to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Site settings (short texts shown across the site).
create table public.site_settings (
  key         text primary key,
  value       text not null,
  label       text not null,
  help        text,
  updated_at  timestamptz not null default now()
);
alter table public.site_settings enable row level security;
create policy "site settings are public" on public.site_settings for select to anon, authenticated using (true);
create policy "admins edit site settings" on public.site_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());
create trigger site_settings_updated_at before update on public.site_settings for each row execute function public.set_updated_at();
insert into public.site_settings (key, label, value, help) values
  ('notice_bar', 'Notice bar (top of every page)', 'A free listing portal, not a coaching academy. Coaches are independent; you deal with them directly.', 'One sentence or two. Leave the meaning: we are not an academy.'),
  ('home_eyebrow', 'Home: small line above headline', 'Free coach directory · Not an academy · No commission', null),
  ('home_headline', 'Home: headline', 'Find the right sports coach, near you.', 'Keep it under 8 words.'),
  ('home_subhead', 'Home: text under headline', 'Search coaches by sport and city, compare their experience and fees, and contact them directly. Free for athletes and parents. Free for coaches.', null),
  ('footer_tagline', 'Footer: tagline', 'Free for athletes. Free for coaches. No commission.', null);

-- Public media for CMS uploads (story covers, inline images, national coach photos). Admin write only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
create policy "admins upload site media" on storage.objects for insert to authenticated
  with check (bucket_id in ('site-media', 'story-covers') and public.is_admin());
create policy "admins replace site media" on storage.objects for update to authenticated
  using (bucket_id in ('site-media', 'story-covers') and public.is_admin());
create policy "admins delete site media" on storage.objects for delete to authenticated
  using (bucket_id in ('site-media', 'story-covers') and public.is_admin());
