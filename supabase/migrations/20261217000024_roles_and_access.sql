-- Role-based access: every signed-in person has one role; admins switch modules on or off per role.

-- ---------- roles ----------
create table public.user_roles (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  role       text not null check (role in ('visitor', 'coach', 'editor', 'moderator', 'admin')),
  updated_at timestamptz not null default now()
);
alter table public.user_roles enable row level security;

-- Modules an admin can grant per role. 'roles' (this screen) is admin-only and not in the grid.
create table public.role_permissions (
  role    text not null check (role in ('visitor', 'coach', 'editor', 'moderator')),
  module  text not null check (module in (
            'coach_dashboard', 'visitor_saved', 'visitor_enquiries', 'visitor_reviews',
            'content', 'courses', 'national', 'coaches', 'featured', 'proofs', 'reviews', 'inbox', 'settings')),
  allowed boolean not null default false,
  primary key (role, module)
);
alter table public.role_permissions enable row level security;

insert into public.role_permissions (role, module, allowed)
select r, m, (r, m) in (
    ('coach', 'coach_dashboard'),
    ('visitor', 'visitor_saved'), ('visitor', 'visitor_enquiries'), ('visitor', 'visitor_reviews'),
    ('editor', 'content'), ('editor', 'courses'), ('editor', 'national'),
    ('moderator', 'coaches'), ('moderator', 'featured'), ('moderator', 'proofs'), ('moderator', 'reviews'), ('moderator', 'inbox'))
  from unnest(array['visitor', 'coach', 'editor', 'moderator']) r,
       unnest(array['coach_dashboard', 'visitor_saved', 'visitor_enquiries', 'visitor_reviews',
                    'content', 'courses', 'national', 'coaches', 'featured', 'proofs', 'reviews', 'inbox', 'settings']) m;

-- Admin = listed in admins (invites) or given the admin role.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid())
      or exists (select 1 from public.user_roles r where r.user_id = auth.uid() and r.role = 'admin');
$$;

create or replace function public.has_module(m text)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_admin() or exists (
    select 1 from public.user_roles ur
      join public.role_permissions rp on rp.role = ur.role
     where ur.user_id = auth.uid() and rp.module = m and rp.allowed);
$$;

create or replace function public.my_role()
returns text language sql stable security definer set search_path = '' as $$
  select case when public.is_admin() then 'admin'
              else (select role from public.user_roles where user_id = auth.uid()) end;
$$;

create or replace function public.my_modules()
returns text[] language sql stable security definer set search_path = '' as $$
  select case when public.is_admin()
              then (select array_agg(distinct module) from public.role_permissions) || array['roles']
              else coalesce((select array_agg(rp.module) from public.user_roles ur
                               join public.role_permissions rp on rp.role = ur.role and rp.allowed
                              where ur.user_id = auth.uid()), '{}') end;
$$;

-- A person picks coach or visitor once; staff roles are given by an admin.
create or replace function public.choose_role(p_role text)
returns text language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Not signed in' using errcode = '28000'; end if;
  if p_role not in ('coach', 'visitor') then raise exception 'Not allowed' using errcode = '42501'; end if;
  insert into public.user_roles (user_id, role) values (auth.uid(), p_role) on conflict (user_id) do nothing;
  return public.my_role();
end $$;

create or replace function public.admin_set_role(p_email text, p_role text)
returns text language plpgsql security definer set search_path = '' as $$
declare uid uuid;
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode = '42501'; end if;
  if p_role not in ('visitor', 'coach', 'editor', 'moderator', 'admin') then raise exception 'Unknown role'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(p_email));
  if uid is null then return 'not_found'; end if;
  if uid = auth.uid() and p_role <> 'admin' then return 'self'; end if;  -- don't lock yourself out
  insert into public.user_roles (user_id, role) values (uid, p_role)
    on conflict (user_id) do update set role = excluded.role, updated_at = now();
  if p_role <> 'admin' then delete from public.admins where user_id = uid; end if;
  return 'ok';
end $$;

create or replace function public.admin_list_roles()
returns table (email text, role text, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select u.email::text, coalesce(case when a.user_id is not null then 'admin' end, r.role, 'none'), coalesce(r.updated_at, u.created_at)
    from auth.users u
    left join public.user_roles r on r.user_id = u.id
    left join public.admins a on a.user_id = u.id
   where public.is_admin()
   order by 2, 1;
$$;

create policy "people read their own role" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "signed-in users read the permission grid" on public.role_permissions for select to authenticated using (true);
create policy "admins change the permission grid" on public.role_permissions for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Backfill: existing coaches and admins.
insert into public.user_roles (user_id, role)
select distinct c.user_id, 'coach' from public.coaches c where c.user_id is not null
on conflict do nothing;
insert into public.user_roles (user_id, role)
select a.user_id, 'admin' from public.admins a
on conflict (user_id) do update set role = 'admin';

-- Admin invites also record the admin role.
create or replace function public.grant_invited_admin()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.admin_invites i where lower(i.email) = lower(new.email)) then
    insert into public.admins (user_id) values (new.id) on conflict do nothing;
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict (user_id) do update set role = 'admin';
  end if;
  return new;
end $$;

-- A coach profile makes its owner a coach.
create or replace function public.coach_role_on_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.user_id is not null then
    insert into public.user_roles (user_id, role) values (new.user_id, 'coach') on conflict (user_id) do nothing;
  end if;
  return new;
end $$;
create trigger coaches_owner_role after insert or update of user_id on public.coaches
  for each row execute function public.coach_role_on_profile();

-- ---------- staff modules replace admin-only rules ----------
drop policy "admins see all coaches" on public.coaches;
create policy "staff see all coaches" on public.coaches for select to authenticated using ((select public.has_module('coaches')));
drop policy "admins moderate coaches" on public.coaches;
create policy "staff moderate coaches" on public.coaches for update to authenticated
  using ((select public.has_module('coaches'))) with check ((select public.has_module('coaches')));

drop policy "admins manage posts" on public.posts;
create policy "editors manage posts" on public.posts for all to authenticated
  using ((select public.has_module('content'))) with check ((select public.has_module('content')));
drop policy "published posts are public" on public.posts;
create policy "published posts are public" on public.posts for select to anon, authenticated
  using (status = 'published' or (select public.has_module('content')));

drop policy "admins manage learning_resources" on public.learning_resources;
create policy "editors manage learning_resources" on public.learning_resources for all to authenticated
  using ((select public.has_module('courses'))) with check ((select public.has_module('courses')));

drop policy "admins manage national_coaches" on public.national_coaches;
create policy "editors manage national_coaches" on public.national_coaches for all to authenticated
  using ((select public.has_module('national'))) with check ((select public.has_module('national')));

drop policy "admins manage featured_coaches" on public.featured_coaches;
create policy "staff manage featured_coaches" on public.featured_coaches for all to authenticated
  using ((select public.has_module('featured'))) with check ((select public.has_module('featured')));
drop policy "approved features are public" on public.featured_coaches;
create policy "approved features are public" on public.featured_coaches for select to anon, authenticated
  using (approved or (select public.has_module('featured')));

drop policy "coaches see their own completions" on public.course_completions;
create policy "coaches see their own completions" on public.course_completions for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_module('proofs')));
drop policy "admins review completions" on public.course_completions;
create policy "staff review completions" on public.course_completions for update to authenticated
  using ((select public.has_module('proofs'))) with check ((select public.has_module('proofs')));

drop policy "coaches and admins read course proofs" on storage.objects;
create policy "coaches and reviewers read course proofs" on storage.objects for select to authenticated
  using (bucket_id = 'course-proofs' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.has_module('proofs'))));

drop policy "admins upload site media" on storage.objects;
create policy "editors upload site media" on storage.objects for insert to authenticated
  with check (bucket_id in ('site-media', 'story-covers') and ((select public.has_module('content')) or (select public.has_module('national')) or (select public.has_module('courses'))));
drop policy "admins replace site media" on storage.objects;
create policy "editors replace site media" on storage.objects for update to authenticated
  using (bucket_id in ('site-media', 'story-covers') and ((select public.has_module('content')) or (select public.has_module('national')) or (select public.has_module('courses'))));
drop policy "admins delete site media" on storage.objects;
create policy "editors delete site media" on storage.objects for delete to authenticated
  using (bucket_id in ('site-media', 'story-covers') and ((select public.has_module('content')) or (select public.has_module('national')) or (select public.has_module('courses'))));

drop policy "admins read contact_messages" on public.contact_messages;
create policy "staff read contact_messages" on public.contact_messages for select to authenticated using ((select public.has_module('inbox')));
drop policy "admins update contact_messages" on public.contact_messages;
create policy "staff update contact_messages" on public.contact_messages for update to authenticated
  using ((select public.has_module('inbox'))) with check ((select public.has_module('inbox')));
drop policy "admins read nominations" on public.nominations;
create policy "staff read nominations" on public.nominations for select to authenticated using ((select public.has_module('inbox')));
drop policy "admins update nominations" on public.nominations;
create policy "staff update nominations" on public.nominations for update to authenticated
  using ((select public.has_module('inbox'))) with check ((select public.has_module('inbox')));
drop policy "admins read removal_requests" on public.removal_requests;
create policy "staff read removal_requests" on public.removal_requests for select to authenticated using ((select public.has_module('inbox')));
drop policy "admins update removal_requests" on public.removal_requests;
create policy "staff update removal_requests" on public.removal_requests for update to authenticated
  using ((select public.has_module('inbox'))) with check ((select public.has_module('inbox')));

drop policy "admins edit site settings" on public.site_settings;
create policy "staff edit site settings" on public.site_settings for update to authenticated
  using ((select public.has_module('settings'))) with check ((select public.has_module('settings')));

-- Moderators may verify, suspend and publish coaches (the guard used to allow only admins).
create or replace function public.coaches_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  base text;
  staff boolean := public.is_privileged() or public.has_module('coaches');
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
      new.slug := old.slug;
      if coalesce(current_setting('coachkhoj.badge', true), '') <> 'on' then
        new.learning_badge := old.learning_badge;
        new.learning_badge_at := old.learning_badge_at;
        new.learning_badge_code := old.learning_badge_code;
        new.learning_courses := old.learning_courses;
      end if;
      if not staff then
        new.verified := old.verified;
        if old.status = 'suspended' or new.status = 'suspended' then
          new.status := old.status;
        end if;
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

-- ---------- visitors: saved coaches ----------
create table public.saved_coaches (
  user_id    uuid not null references auth.users (id) on delete cascade,
  coach_id   uuid not null references public.coaches (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, coach_id)
);
alter table public.saved_coaches enable row level security;
create policy "people see their saved coaches" on public.saved_coaches for select to authenticated using (user_id = (select auth.uid()));
create policy "visitors save coaches" on public.saved_coaches for insert to authenticated
  with check (user_id = (select auth.uid()) and (select public.has_module('visitor_saved')) and public.is_published_coach(coach_id));
create policy "people unsave coaches" on public.saved_coaches for delete to authenticated using (user_id = (select auth.uid()));

create or replace function public.my_saved_coaches()
returns table (id uuid, slug text, full_name text, headline text, photo_url text, verified boolean, years_experience smallint,
               fee_min integer, fee_max integer, fee_unit text, currency text, training_modes text[], area text,
               sport_slug text, sport_name text, city_slug text, city_name text, learning_badge text, saved_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select c.id, c.slug, c.full_name, c.headline, c.photo_url, c.verified, c.years_experience, c.fee_min, c.fee_max, c.fee_unit,
         c.currency, c.training_modes, c.area, s.slug, s.name, ci.slug, ci.name, c.learning_badge, sc.created_at
    from public.saved_coaches sc
    join public.coaches c on c.id = sc.coach_id and c.status = 'published'
    join public.sports s on s.id = c.sport_id
    left join public.cities ci on ci.id = c.city_id
   where sc.user_id = auth.uid()
   order by sc.created_at desc;
$$;

-- ---------- visitors: their own enquiries ----------
alter table public.enquiries add column sender_user_id uuid references auth.users (id) on delete set null;
create index enquiries_sender_idx on public.enquiries (sender_user_id) where sender_user_id is not null;

-- Stamp the signed-in sender; nobody can claim someone else's enquiry.
create or replace function public.enquiries_sender_stamp()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.sender_user_id := auth.uid();
  return new;
end $$;
create trigger enquiries_sender before insert on public.enquiries
  for each row execute function public.enquiries_sender_stamp();

-- ---------- reviews ----------
create table public.reviews (
  id              uuid primary key default gen_random_uuid(),
  coach_id        uuid not null references public.coaches (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  display_name    text not null check (char_length(display_name) between 2 and 60),
  rating          smallint not null check (rating between 1 and 5),
  body            text not null check (char_length(body) between 20 and 1500),
  status          text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  moderation_note text check (char_length(moderation_note) <= 300),
  created_at      timestamptz not null default now(),
  reviewed_at     timestamptz,
  reviewed_by     uuid,
  unique (coach_id, user_id)
);
create index reviews_coach_idx on public.reviews (coach_id) where status = 'approved';
alter table public.reviews enable row level security;

-- Only people who sent this coach an enquiry may review them, and never their own profile.
create or replace function public.can_review(p_coach uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.has_module('visitor_reviews')
     and exists (select 1 from public.enquiries e where e.coach_id = p_coach and e.sender_user_id = auth.uid())
     and not exists (select 1 from public.coaches c where c.id = p_coach and c.user_id = auth.uid());
$$;

create or replace function public.reviews_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if public.has_module('reviews') and tg_op = 'UPDATE' and new.status is distinct from old.status then
    new.reviewed_by := auth.uid(); new.reviewed_at := now();
    new.user_id := old.user_id; new.coach_id := old.coach_id; new.body := old.body; new.rating := old.rating; new.display_name := old.display_name;
    return new;
  end if;
  -- Authors: every new or edited review waits for moderation.
  if tg_op = 'UPDATE' then new.user_id := old.user_id; new.coach_id := old.coach_id; new.created_at := old.created_at; end if;
  if tg_op = 'INSERT' then new.user_id := auth.uid(); end if;
  new.status := 'pending'; new.moderation_note := null; new.reviewed_by := null; new.reviewed_at := null;
  return new;
end $$;
create trigger reviews_guard before insert or update on public.reviews for each row execute function public.reviews_guard();

create policy "approved reviews are public" on public.reviews for select to anon, authenticated
  using (status = 'approved' or user_id = (select auth.uid()) or (select public.has_module('reviews')));
create policy "enquirers write reviews" on public.reviews for insert to authenticated
  with check (user_id = (select auth.uid()) and public.can_review(coach_id));
create policy "authors edit, moderators decide" on public.reviews for update to authenticated
  using (user_id = (select auth.uid()) or (select public.has_module('reviews')))
  with check (user_id = (select auth.uid()) or (select public.has_module('reviews')));
create policy "authors or moderators delete reviews" on public.reviews for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.has_module('reviews')));

create or replace function public.my_enquiries()
returns table (id uuid, coach_slug text, coach_name text, sport_name text, message text, status text, created_at timestamptz, reviewed boolean)
language sql stable security definer set search_path = '' as $$
  select e.id, c.slug, c.full_name, s.name, e.message, e.status::text, e.created_at,
         exists (select 1 from public.reviews r where r.coach_id = e.coach_id and r.user_id = auth.uid())
    from public.enquiries e
    join public.coaches c on c.id = e.coach_id
    join public.sports s on s.id = c.sport_id
   where e.sender_user_id = auth.uid() and public.has_module('visitor_enquiries')
   order by e.created_at desc;
$$;

-- Moderators see which coach a pending review is about.
create or replace function public.reviews_queue()
returns table (id uuid, coach_name text, coach_slug text, display_name text, rating smallint, body text, status text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.id, c.full_name, c.slug, r.display_name, r.rating, r.body, r.status, r.created_at
    from public.reviews r join public.coaches c on c.id = r.coach_id
   where public.has_module('reviews')
   order by (r.status = 'pending') desc, r.created_at desc
   limit 200;
$$;

-- ---------- grants ----------
revoke execute on function public.my_role(), public.my_modules(), public.choose_role(text),
  public.admin_set_role(text, text), public.admin_list_roles(), public.my_saved_coaches(), public.my_enquiries(),
  public.can_review(uuid), public.reviews_queue() from public, anon;
grant execute on function public.has_module(text) to anon, authenticated;  -- used inside public read rules; false for visitors
grant execute on function public.my_role(), public.my_modules(), public.choose_role(text),
  public.admin_set_role(text, text), public.admin_list_roles(), public.my_saved_coaches(), public.my_enquiries(),
  public.can_review(uuid), public.reviews_queue() to authenticated;
revoke execute on function public.coach_role_on_profile(), public.enquiries_sender_stamp(), public.reviews_guard() from public, anon, authenticated;
