-- Learning badges: coaches upload proof of finishing courses from the Learn page; an admin approves;
-- the badge tier (bronze/silver/gold) is recomputed from approved completions.

-- 1. Admins by invite: whoever signs up with an invited email becomes an admin.
create table public.admin_invites (email text primary key);
alter table public.admin_invites enable row level security; -- no policies: dashboard only
insert into public.admin_invites (email) values ('siddharth.patil@coachkhoj.com');

create or replace function public.grant_invited_admin()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.admin_invites i where lower(i.email) = lower(new.email)) then
    insert into public.admins (user_id) values (new.id) on conflict do nothing;
  end if;
  return new;
end $$;
revoke execute on function public.grant_invited_admin() from public, anon, authenticated;
create trigger grant_invited_admin after insert on auth.users
  for each row execute function public.grant_invited_admin();
-- and anyone already signed up with an invited email
insert into public.admins (user_id)
select u.id from auth.users u join public.admin_invites i on lower(i.email) = lower(u.email)
on conflict do nothing;

-- 2. Badge columns on coaches (only the badge function may change them).
alter table public.coaches
  add column learning_badge text check (learning_badge in ('bronze', 'silver', 'gold')),
  add column learning_badge_at timestamptz,
  add column learning_badge_code uuid unique,
  add column learning_courses smallint not null default 0;

create or replace function public.coaches_guard()
returns trigger language plpgsql security definer set search_path = '' as $function$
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
      new.learning_badge := null; new.learning_badge_at := null; new.learning_badge_code := null; new.learning_courses := 0;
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
      if coalesce(current_setting('coachkhoj.badge', true), '') <> 'on' then
        new.learning_badge := old.learning_badge;
        new.learning_badge_at := old.learning_badge_at;
        new.learning_badge_code := old.learning_badge_code;
        new.learning_courses := old.learning_courses;
      end if;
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
$function$;

-- 3. Completions with proof.
create table public.course_completions (
  id            uuid primary key default gen_random_uuid(),
  coach_id      uuid not null references public.coaches (id) on delete cascade,
  user_id       uuid not null default auth.uid(),
  resource_id   uuid not null references public.learning_resources (id),
  completed_on  date not null,
  proof_path    text not null,
  status        text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_note   text,
  reviewed_by   uuid,
  reviewed_at   timestamptz,
  created_at    timestamptz not null default now(),
  unique (coach_id, resource_id)
);
create index course_completions_status_idx on public.course_completions (status, created_at);
alter table public.course_completions enable row level security;

create policy "coaches see their own completions" on public.course_completions
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "coaches add completions to their own profile" on public.course_completions
  for insert to authenticated with check (
    user_id = auth.uid()
    and exists (select 1 from public.coaches c where c.id = coach_id and c.user_id = auth.uid())
    and proof_path like auth.uid()::text || '/%'
  );
create policy "coaches withdraw unapproved completions" on public.course_completions
  for delete to authenticated using ((user_id = auth.uid() and status <> 'approved') or public.is_admin());
create policy "admins review completions" on public.course_completions
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create or replace function public.course_completions_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if not public.is_privileged() then
      new.status := 'pending'; new.review_note := null; new.reviewed_by := null; new.reviewed_at := null;
      new.user_id := auth.uid();
    end if;
    if new.completed_on > current_date then
      raise exception 'Completion date cannot be in the future.' using errcode = 'P0001';
    end if;
  else
    new.coach_id := old.coach_id; new.user_id := old.user_id; new.resource_id := old.resource_id;
    new.proof_path := old.proof_path; new.created_at := old.created_at;
    if new.status is distinct from old.status then
      new.reviewed_by := auth.uid(); new.reviewed_at := now();
    end if;
  end if;
  return new;
end $$;
revoke execute on function public.course_completions_guard() from public, anon, authenticated;
create trigger course_completions_guard before insert or update on public.course_completions
  for each row execute function public.course_completions_guard();

-- 4. Badge recompute.
create or replace function public.recompute_learning_badge(p_coach uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  total int; safety int; sport int; tier text;
begin
  select count(*),
         count(*) filter (where r.topic = 'safety'),
         count(*) filter (where r.topic = 'sport')
    into total, safety, sport
    from public.course_completions cc
    join public.learning_resources r on r.id = cc.resource_id
   where cc.coach_id = p_coach and cc.status = 'approved';

  tier := case
    when total >= 8 and safety >= 2 and sport >= 1 then 'gold'
    when total >= 5 and safety >= 1 then 'silver'
    when total >= 3 then 'bronze'
  end;

  perform set_config('coachkhoj.badge', 'on', true);
  update public.coaches c
     set learning_courses = total,
         learning_badge = tier,
         learning_badge_at = case when tier is distinct from c.learning_badge then now() else c.learning_badge_at end,
         learning_badge_code = case when tier is not null then coalesce(c.learning_badge_code, gen_random_uuid()) else c.learning_badge_code end
   where c.id = p_coach;
  perform set_config('coachkhoj.badge', 'off', true);
end $$;
revoke execute on function public.recompute_learning_badge(uuid) from public, anon, authenticated;

create or replace function public.course_completions_after()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  cid uuid := case when tg_op = 'DELETE' then old.coach_id else new.coach_id end;
begin
  if exists (select 1 from public.coaches where id = cid) then
    perform public.recompute_learning_badge(cid);
  end if;
  return null;
end $$;
revoke execute on function public.course_completions_after() from public, anon, authenticated;
create trigger course_completions_after after insert or update or delete on public.course_completions
  for each row execute function public.course_completions_after();

-- 5. Public certificate check by code (works even if the profile is unpublished later).
create or replace function public.verify_learning_badge(p_code uuid)
returns table (full_name text, slug text, sport_name text, learning_badge text, learning_badge_at timestamptz,
               learning_courses smallint, published boolean, courses jsonb)
language sql stable security definer set search_path = '' as $$
  select c.full_name, c.slug, s.name, c.learning_badge, c.learning_badge_at, c.learning_courses,
         c.status = 'published',
         coalesce((select jsonb_agg(jsonb_build_object('title', r.title, 'provider', r.provider, 'completed_on', cc.completed_on)
                                    order by cc.completed_on)
                     from public.course_completions cc join public.learning_resources r on r.id = cc.resource_id
                    where cc.coach_id = c.id and cc.status = 'approved'), '[]'::jsonb)
    from public.coaches c join public.sports s on s.id = c.sport_id
   where c.learning_badge_code = p_code
$$;
grant execute on function public.verify_learning_badge(uuid) to anon, authenticated;

-- 6. Search: "keeps learning" filter and badge boost.
drop function if exists public.search_coaches(text, text, text, integer, integer);
create or replace function public.search_coaches(q text default null, sport text default null, city text default null,
  lim integer default 24, off integer default 0, learning boolean default false)
returns table(id uuid, slug text, full_name text, headline text, photo_url text, verified boolean, years_experience smallint,
  fee_min integer, fee_max integer, fee_unit text, currency text, training_modes text[], area text, sport_slug text, sport_name text,
  city_slug text, city_name text, learning_badge text, total_count bigint)
language sql stable set search_path to '' as $function$
  with tsq as (
    select case when nullif(trim(q), '') is null then null
                else websearch_to_tsquery('simple', q) end as query
  )
  select c.id, c.slug, c.full_name, c.headline, c.photo_url, c.verified,
         c.years_experience, c.fee_min, c.fee_max, c.fee_unit, c.currency,
         c.training_modes, c.area, s.slug, s.name, ci.slug, ci.name, c.learning_badge,
         count(*) over () as total_count
    from public.coaches c
    join public.sports s on s.id = c.sport_id
    left join public.cities ci on ci.id = c.city_id
    cross join tsq
   where c.status = 'published'
     and (sport is null or s.slug = sport)
     and (city is null or ci.slug = city)
     and (not coalesce(learning, false) or c.learning_badge is not null)
     and (tsq.query is null
          or c.search @@ tsq.query
          or c.full_name operator(extensions.%) q
          or s.name ilike '%' || q || '%')
   order by c.verified desc,
            case c.learning_badge when 'gold' then 3 when 'silver' then 2 when 'bronze' then 1 else 0 end desc,
            case when tsq.query is null then 0 else ts_rank(c.search, tsq.query) end desc,
            c.published_at desc nulls last
   limit least(greatest(lim, 1), 60)
  offset greatest(off, 0);
$function$;
grant execute on function public.search_coaches(text, text, text, integer, integer, boolean) to anon, authenticated;

-- 7. Private bucket for proofs: owner folder = auth.uid(); admins can read all.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('course-proofs', 'course-proofs', false, 5242880, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
create policy "coaches upload their own course proofs" on storage.objects for insert to authenticated
  with check (bucket_id = 'course-proofs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "coaches and admins read course proofs" on storage.objects for select to authenticated
  using (bucket_id = 'course-proofs' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
create policy "coaches and admins delete course proofs" on storage.objects for delete to authenticated
  using (bucket_id = 'course-proofs' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
