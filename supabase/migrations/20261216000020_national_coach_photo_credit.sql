-- Credit line for national coach photos (shown under the photo).
alter table public.national_coaches
  add column if not exists photo_credit text check (char_length(photo_credit) <= 160),
  add column if not exists photo_credit_url text check (photo_credit_url ~ '^https://');
