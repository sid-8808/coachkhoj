-- Functions, triggers, row level security, storage

-- ---------- helpers ----------
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;

-- True for the service role, the SQL editor, and listed admins.
create or replace function public.is_privileged()
returns boolean
language sql stable security definer set search_path = ''
as $$
  -- The 'role' setting is the caller's role even inside SECURITY DEFINER code.
  select coalesce(nullif(current_setting('role', true), 'none'), session_user)
           not in ('anon', 'authenticated')
         or public.is_admin();
$$;

create or replace function public.slugify(txt text)
returns text
language sql immutable set search_path = ''
as $$
  select trim(both '-' from regexp_replace(lower(coalesce(txt, '')), '[^a-z0-9]+', '-', 'g'));
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------- coach guard: owners cannot grant themselves privileges ----------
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
      -- user_id changes only through claim_profile(), which sets this transaction-local flag.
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
    new.consent_at := coalesce(new.consent_at, now());
    new.published_at := coalesce(new.published_at, now());
  end if;
  return new;
end;
$$;

create trigger coaches_guard before insert or update on public.coaches
  for each row execute function public.coaches_guard();
create trigger coaches_updated_at before update on public.coaches
  for each row execute function public.set_updated_at();
create trigger coach_private_updated_at before update on public.coach_private
  for each row execute function public.set_updated_at();
create trigger posts_updated_at before update on public.posts
  for each row execute function public.set_updated_at();

-- ---------- enquiry spam guard ----------
create or replace function public.enquiries_guard()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_privileged() then
    new.status := 'new';
    if (select count(*) from public.enquiries e
        where lower(e.email) = lower(new.email)
          and e.created_at > now() - interval '1 hour') >= 5 then
      raise exception 'Too many enquiries. Please try again later.' using errcode = 'P0001';
    end if;
    if exists (select 1 from public.enquiries e
               where lower(e.email) = lower(new.email)
                 and e.coach_id = new.coach_id
                 and e.created_at > now() - interval '1 day') then
      raise exception 'You already contacted this coach today.' using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;

create trigger enquiries_guard before insert on public.enquiries
  for each row execute function public.enquiries_guard();

-- ---------- claim an invited/imported profile with its token ----------
create or replace function public.claim_profile(token uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  claimed_slug text;
begin
  if auth.uid() is null then
    raise exception 'Sign in first.' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.coaches c where c.user_id = auth.uid()) then
    raise exception 'Your account already has a coach profile.' using errcode = 'P0001';
  end if;

  perform set_config('coachkhoj.claiming', 'on', true);
  update public.coaches c
     set user_id = auth.uid()
    from public.coach_claims k
   where k.token = claim_profile.token and k.coach_id = c.id
     and c.user_id is null and c.status <> 'suspended'
  returning c.slug into claimed_slug;

  perform set_config('coachkhoj.claiming', 'off', true);

  if claimed_slug is not null then
    delete from public.coach_claims k where k.token = claim_profile.token;
  end if;

  if claimed_slug is null then
    raise exception 'This claim link is invalid or already used.' using errcode = 'P0001';
  end if;
  return claimed_slug;
end;
$$;

revoke all on function public.claim_profile(uuid) from public, anon;
grant execute on function public.claim_profile(uuid) to authenticated;

-- ---------- search ----------
create or replace function public.search_coaches(
  q text default null,
  sport text default null,
  city text default null,
  lim integer default 24,
  off integer default 0
)
returns table (
  id uuid, slug text, full_name text, headline text, photo_url text, verified boolean,
  years_experience smallint, fee_min integer, fee_max integer, fee_unit text, currency text,
  training_modes text[], area text, sport_slug text, sport_name text,
  city_slug text, city_name text, total_count bigint
)
language sql stable security invoker set search_path = ''
as $$
  with tsq as (
    select case when nullif(trim(q), '') is null then null
                else websearch_to_tsquery('simple', q) end as query
  )
  select c.id, c.slug, c.full_name, c.headline, c.photo_url, c.verified,
         c.years_experience, c.fee_min, c.fee_max, c.fee_unit, c.currency,
         c.training_modes, c.area, s.slug, s.name, ci.slug, ci.name,
         count(*) over () as total_count
    from public.coaches c
    join public.sports s on s.id = c.sport_id
    left join public.cities ci on ci.id = c.city_id
    cross join tsq
   where c.status = 'published'
     and (sport is null or s.slug = sport)
     and (city is null or ci.slug = city)
     and (tsq.query is null
          or c.search @@ tsq.query
          or c.full_name operator(extensions.%) q
          or s.name ilike '%' || q || '%')
   order by c.verified desc,
            case when tsq.query is null then 0 else ts_rank(c.search, tsq.query) end desc,
            c.published_at desc nulls last
   limit least(greatest(lim, 1), 60)
  offset greatest(off, 0);
$$;

grant execute on function public.search_coaches(text, text, text, integer, integer) to anon, authenticated;

-- ---------- Coach of the Day ----------
-- An approved editorial pick wins; otherwise a stable daily rotation over opted-in published coaches.
create or replace function public.coach_of_the_day(d date default (now() at time zone 'Asia/Kolkata')::date)
returns table (coach_id uuid, story_md text, feature_date date)
language sql stable security invoker set search_path = ''
as $$
  (select f.coach_id, f.story_md, f.feature_date
     from public.featured_coaches f
     join public.coaches c on c.id = f.coach_id and c.status = 'published'
    where f.feature_date = d and f.approved)
  union all
  (select c.id, null::text, d
     from public.coaches c
    where c.status = 'published' and c.featured_opt_in
      and not exists (select 1 from public.featured_coaches f
                       join public.coaches c2 on c2.id = f.coach_id and c2.status = 'published'
                      where f.feature_date = d and f.approved)
    order by md5(c.id::text || d::text)
    limit 1)
  limit 1;
$$;

grant execute on function public.coach_of_the_day(date) to anon, authenticated;

-- Published coach counts per sport and city (drives SEO pages + sitemap).
create view public.sport_city_counts
with (security_invoker = true) as
  select s.slug as sport_slug, s.name as sport_name,
         ci.slug as city_slug, ci.name as city_name,
         count(*)::integer as coaches
    from public.coaches c
    join public.sports s on s.id = c.sport_id
    join public.cities ci on ci.id = c.city_id
   where c.status = 'published'
   group by s.slug, s.name, ci.slug, ci.name;

-- ---------- row level security ----------
alter table public.sports            enable row level security;
alter table public.cities            enable row level security;
alter table public.coaches           enable row level security;
alter table public.coach_private     enable row level security;
alter table public.enquiries         enable row level security;
alter table public.featured_coaches  enable row level security;
alter table public.posts             enable row level security;
alter table public.nominations       enable row level security;
alter table public.removal_requests  enable row level security;
alter table public.contact_messages  enable row level security;
alter table public.admins            enable row level security;
alter table public.coach_claims      enable row level security;

create policy "sports are public" on public.sports for select to anon, authenticated using (true);
create policy "cities are public" on public.cities for select to anon, authenticated using (true);

create policy "published coaches are public, owners see their own"
  on public.coaches for select to anon, authenticated
  using (status = 'published' or user_id = (select auth.uid()) or (select public.is_admin()));
create policy "signed-in users create their own profile"
  on public.coaches for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "owners update their profile"
  on public.coaches for update to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()))
  with check (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "owners delete their profile"
  on public.coaches for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "owners manage private contact"
  on public.coach_private for all to authenticated
  using (exists (select 1 from public.coaches c where c.id = coach_id and c.user_id = (select auth.uid())))
  with check (exists (select 1 from public.coaches c where c.id = coach_id and c.user_id = (select auth.uid())));

create policy "anyone can enquire to a published coach"
  on public.enquiries for insert to anon, authenticated
  with check (exists (select 1 from public.coaches c where c.id = coach_id and c.status = 'published'));
create policy "coaches read their enquiries"
  on public.enquiries for select to authenticated
  using (exists (select 1 from public.coaches c where c.id = coach_id and c.user_id = (select auth.uid()))
         or (select public.is_admin()));
create policy "coaches update their enquiries"
  on public.enquiries for update to authenticated
  using (exists (select 1 from public.coaches c where c.id = coach_id and c.user_id = (select auth.uid())))
  with check (exists (select 1 from public.coaches c where c.id = coach_id and c.user_id = (select auth.uid())));

create policy "approved features are public"
  on public.featured_coaches for select to anon, authenticated
  using (approved or (select public.is_admin()));

create policy "published posts are public"
  on public.posts for select to anon, authenticated
  using (status = 'published' or (select public.is_admin()));

create policy "anyone can nominate" on public.nominations for insert to anon, authenticated with check (true);
create policy "anyone can request removal" on public.removal_requests for insert to anon, authenticated with check (true);
create policy "anyone can send a message" on public.contact_messages for insert to anon, authenticated with check (true);

-- ---------- storage: coach photos ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('coach-photos', 'coach-photos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "coaches upload into their own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'coach-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "coaches replace their own photos"
  on storage.objects for update to authenticated
  using (bucket_id = 'coach-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "coaches delete their own photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'coach-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
