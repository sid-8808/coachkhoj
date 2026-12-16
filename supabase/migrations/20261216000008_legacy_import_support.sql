-- Support for profiles migrated from the original coachkhoj.com (2016–2026).

-- Old profile id, so /profile/{name}/{id} links can redirect to the new page.
alter table public.coaches add column legacy_id integer unique;

-- Sports present on the original site.
insert into public.sports (slug, name, emoji, sort_order) values
  ('softball', 'Softball', '🥎', 41),
  ('body-building', 'Body Building', '💪', 42),
  ('tchoukball', 'Tchoukball', '🤾', 43),
  ('snooker', 'Snooker', '🎱', 44),
  ('mallakhamb', 'Mallakhamb', '🤸', 45),
  ('langadi', 'Langadi', '🏃', 46),
  ('carrom', 'Carrom', '🎯', 47),
  ('zumba', 'Zumba', '💃', 48),
  ('throwball', 'Throwball', '🏐', 49),
  ('ball-badminton', 'Ball Badminton', '🏸', 50),
  ('dodgeball', 'Dodgeball', '🤾', 51),
  ('jump-rope', 'Jump Rope', '🏃', 52),
  ('adventure-racing', 'Adventure Racing', '🧗', 53),
  ('sailing', 'Sailing', '⛵', 54),
  ('mixed-martial-arts', 'Mixed Martial Arts', '🥋', 55)
on conflict (slug) do nothing;

-- Cities present on the original site.
insert into public.cities (slug, name, state) values
  ('ahmednagar', 'Ahmednagar', 'Maharashtra'),
  ('jalgaon', 'Jalgaon', 'Maharashtra'),
  ('akola', 'Akola', 'Maharashtra'),
  ('kolhapur', 'Kolhapur', 'Maharashtra'),
  ('yavatmal', 'Yavatmal', 'Maharashtra'),
  ('amravati', 'Amravati', 'Maharashtra'),
  ('panvel', 'Panvel', 'Maharashtra'),
  ('beed', 'Beed', 'Maharashtra'),
  ('sangli', 'Sangli', 'Maharashtra'),
  ('latur', 'Latur', 'Maharashtra'),
  ('buldhana', 'Buldhana', 'Maharashtra'),
  ('solapur', 'Solapur', 'Maharashtra'),
  ('nandurbar', 'Nandurbar', 'Maharashtra'),
  ('sindhudurg', 'Sindhudurg', 'Maharashtra'),
  ('satara', 'Satara', 'Maharashtra'),
  ('ghaziabad', 'Ghaziabad', 'Uttar Pradesh'),
  ('lonavala', 'Lonavala', 'Maharashtra'),
  ('parbhani', 'Parbhani', 'Maharashtra'),
  ('nanded', 'Nanded', 'Maharashtra'),
  ('gondia', 'Gondia', 'Maharashtra'),
  ('raigad', 'Raigad', 'Maharashtra'),
  ('ratnagiri', 'Ratnagiri', 'Maharashtra'),
  ('secunderabad', 'Secunderabad', 'Telangana'),
  ('tarapur', 'Tarapur', 'Maharashtra'),
  ('palghar', 'Palghar', 'Maharashtra')
on conflict (slug) do nothing;

-- Imported profiles were never consented under the new notice: don't stamp consent_at for them.
create or replace function public.coaches_guard()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  base text;
begin
  if tg_op = 'INSERT' then
    if new.slug is null or new.slug = '' then
      base := nullif(public.slugify(new.full_name), '');
      new.slug := coalesce(base, 'coach') || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);
    end if;
    if not public.is_privileged() then
      new.user_id := auth.uid();
      new.source := 'self';
      new.verified := false;
      if new.status = 'suspended' then new.status := 'draft'; end if;
    end if;
  else
    if not public.is_privileged() then
      if not (current_setting('coachkhoj.claiming', true) = 'on'
              and old.user_id is null and new.user_id = auth.uid()) then
        new.user_id := old.user_id;
      end if;
      new.source := old.source;
      new.verified := old.verified;
      new.slug := old.slug;
      if old.status = 'suspended' or new.status = 'suspended' then
        new.status := old.status;
      end if;
    end if;
  end if;

  if new.status = 'published' then
    new.published_at := coalesce(new.published_at, now());
    if new.user_id is not null then
      new.consent_at := coalesce(new.consent_at, now());
    end if;
  end if;
  return new;
end;
$$;
revoke execute on function public.coaches_guard() from public, anon, authenticated;
