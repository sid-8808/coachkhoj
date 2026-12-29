-- CRM inside /admin: coach outreach, leads, partners & sponsors, tasks, dashboard.
-- Access: module 'crm' = everything; module 'crm_own' = only records assigned to you (for volunteers/interns).

-- 1. Roles and modules -------------------------------------------------------
alter table public.user_roles drop constraint user_roles_role_check;
alter table public.user_roles add constraint user_roles_role_check check (role in ('visitor','coach','editor','moderator','volunteer','admin'));
alter table public.role_permissions drop constraint role_permissions_role_check;
alter table public.role_permissions add constraint role_permissions_role_check check (role in ('visitor','coach','editor','moderator','volunteer'));
alter table public.role_permissions drop constraint role_permissions_module_check;
alter table public.role_permissions add constraint role_permissions_module_check check (module in (
  'coach_dashboard','visitor_saved','visitor_enquiries','visitor_reviews',
  'content','courses','national','coaches','featured','proofs','reviews','inbox','settings','jobs','crm','crm_own'));

insert into public.role_permissions (role, module, allowed)
select r, m, (r = 'volunteer' and m = 'crm_own')
  from unnest(array['visitor','coach','editor','moderator','volunteer']) r
 cross join unnest(array['coach_dashboard','visitor_saved','visitor_enquiries','visitor_reviews','content','courses','national','coaches','featured','proofs','reviews','inbox','settings','jobs','crm','crm_own']) m
on conflict (role, module) do nothing;

create or replace function public.admin_set_role(p_email text, p_role text)
 returns text language plpgsql security definer set search_path to '' as $function$
declare uid uuid;
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode = '42501'; end if;
  if p_role not in ('visitor', 'coach', 'editor', 'moderator', 'volunteer', 'admin') then raise exception 'Unknown role'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(p_email));
  if uid is null then return 'not_found'; end if;
  if uid = auth.uid() and p_role <> 'admin' then return 'self'; end if;
  insert into public.user_roles (user_id, role) values (uid, p_role)
    on conflict (user_id) do update set role = excluded.role, updated_at = now();
  if p_role <> 'admin' then delete from public.admins where user_id = uid; end if;
  return 'ok';
end $function$;

create or replace function public.crm_full() returns boolean language sql stable security definer set search_path = '' as $$
  select public.has_module('crm');
$$;
create or replace function public.crm_any() returns boolean language sql stable security definer set search_path = '' as $$
  select public.has_module('crm') or public.has_module('crm_own');
$$;
grant execute on function public.crm_full(), public.crm_any() to authenticated;

-- 2. Tables -------------------------------------------------------------------
create table public.crm_contacts (
  id uuid primary key default gen_random_uuid(),
  pipeline text not null check (pipeline in ('outreach','lead','partner')),
  stage text not null,
  kind text not null default 'other' check (kind in ('coach','parent','academy','school','club','federation','sponsor','company','other')),
  name text not null check (length(btrim(name)) between 1 and 160),
  organisation text check (length(organisation) <= 160),
  role_title text check (length(role_title) <= 120),
  email text check (length(email) <= 200),
  phone text check (length(phone) <= 40),
  city text check (length(city) <= 80),
  sport text check (length(sport) <= 60),
  website text check (length(website) <= 300),
  coach_id uuid unique references public.coaches(id) on delete set null,
  org_id uuid references public.organisations(id) on delete set null,
  source text check (length(source) <= 80),
  tags text[] not null default '{}',
  owner_id uuid references auth.users(id) on delete set null,
  next_follow_up date,
  value_inr integer check (value_inr >= 0),
  notes text check (length(notes) <= 4000),
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_activity_at timestamptz
);
create index crm_contacts_pipeline_stage on public.crm_contacts (pipeline, stage);
create index crm_contacts_owner on public.crm_contacts (owner_id);
create index crm_contacts_follow_up on public.crm_contacts (next_follow_up) where next_follow_up is not null;

create table public.crm_activities (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.crm_contacts(id) on delete cascade,
  kind text not null check (kind in ('call','whatsapp','email','meeting','note','stage','system')),
  body text not null check (length(body) between 1 and 2000),
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index crm_activities_contact on public.crm_activities (contact_id, created_at desc);

create table public.crm_tasks (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid references public.crm_contacts(id) on delete cascade,
  title text not null check (length(btrim(title)) between 1 and 200),
  due_on date,
  assignee uuid references auth.users(id) on delete set null,
  done boolean not null default false,
  done_at timestamptz,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index crm_tasks_assignee on public.crm_tasks (assignee, done, due_on);

-- 3. Rules (stages per pipeline, what volunteers may change) ------------------
create or replace function public.crm_contacts_guard() returns trigger language plpgsql set search_path = '' as $$
declare ok text[];
begin
  ok := case new.pipeline
    when 'outreach' then array['new','contacted','interested','claimed','not_interested','unreachable']
    when 'lead'     then array['new','in_progress','won','lost']
    when 'partner'  then array['prospect','in_talks','agreed','active','closed'] end;
  if not (new.stage = any(ok)) then raise exception 'Unknown stage % for %', new.stage, new.pipeline; end if;
  new.name := btrim(new.name);
  new.tags := coalesce((select array_agg(distinct left(lower(btrim(t)), 30)) from unnest(new.tags) t where btrim(t) <> ''), '{}');
  new.updated_at := now();
  if tg_op = 'INSERT' then
    if auth.uid() is not null and not public.crm_full() then new.owner_id := auth.uid(); end if;
  else
    if auth.uid() is not null and not public.crm_full() then
      -- volunteers keep ownership and links as they are
      new.owner_id := old.owner_id; new.coach_id := old.coach_id; new.org_id := old.org_id; new.pipeline := old.pipeline;
    end if;
    if new.stage is distinct from old.stage then
      insert into public.crm_activities (contact_id, kind, body) values (new.id, 'stage', old.stage || ' → ' || new.stage);
    end if;
  end if;
  return new;
end $$;
create trigger crm_contacts_guard before insert or update on public.crm_contacts for each row execute function public.crm_contacts_guard();

create or replace function public.crm_activity_touch() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.crm_contacts set last_activity_at = new.created_at where id = new.contact_id;
  return new;
end $$;
create trigger crm_activity_touch after insert on public.crm_activities for each row execute function public.crm_activity_touch();

create or replace function public.crm_tasks_guard() returns trigger language plpgsql set search_path = '' as $$
begin
  if auth.uid() is not null and not public.crm_full() then
    if tg_op = 'INSERT' then new.assignee := auth.uid(); else new.assignee := old.assignee; new.contact_id := old.contact_id; end if;
  end if;
  new.done_at := case when new.done then coalesce(new.done_at, now()) else null end;
  return new;
end $$;
create trigger crm_tasks_guard before insert or update on public.crm_tasks for each row execute function public.crm_tasks_guard();

-- 4. Row-level security ----------------------------------------------------------
create or replace function public.crm_can_see(p_contact uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select public.crm_full() or (public.has_module('crm_own') and exists (
    select 1 from public.crm_contacts c where c.id = p_contact and c.owner_id = auth.uid()));
$$;
grant execute on function public.crm_can_see(uuid) to authenticated;

alter table public.crm_contacts enable row level security;
alter table public.crm_activities enable row level security;
alter table public.crm_tasks enable row level security;
revoke all on public.crm_contacts, public.crm_activities, public.crm_tasks from anon;
grant select, insert, update, delete on public.crm_contacts, public.crm_activities, public.crm_tasks to authenticated;

create policy "crm read contacts" on public.crm_contacts for select to authenticated
  using ((select public.crm_full()) or ((select public.has_module('crm_own')) and owner_id = (select auth.uid())));
create policy "crm add contacts" on public.crm_contacts for insert to authenticated
  with check ((select public.crm_any()));
create policy "crm edit contacts" on public.crm_contacts for update to authenticated
  using ((select public.crm_full()) or ((select public.has_module('crm_own')) and owner_id = (select auth.uid())));
create policy "crm delete contacts" on public.crm_contacts for delete to authenticated using ((select public.crm_full()));

create policy "crm read activities" on public.crm_activities for select to authenticated using (public.crm_can_see(contact_id));
create policy "crm add activities" on public.crm_activities for insert to authenticated
  with check (public.crm_can_see(contact_id) and created_by = (select auth.uid()) and kind <> 'system');
create policy "crm delete activities" on public.crm_activities for delete to authenticated using ((select public.crm_full()));

create policy "crm read tasks" on public.crm_tasks for select to authenticated
  using ((select public.crm_full()) or assignee = (select auth.uid()));
create policy "crm add tasks" on public.crm_tasks for insert to authenticated
  with check ((select public.crm_any()) and (contact_id is null or public.crm_can_see(contact_id)));
create policy "crm edit tasks" on public.crm_tasks for update to authenticated
  using ((select public.crm_full()) or assignee = (select auth.uid()));
create policy "crm delete tasks" on public.crm_tasks for delete to authenticated
  using ((select public.crm_full()) or created_by = (select auth.uid()));

-- Staff who can own records (for the owner and assignee pickers).
create or replace function public.crm_staff() returns table (user_id uuid, email text, role text)
language sql stable security definer set search_path = '' as $$
  select u.id, u.email::text, coalesce(case when a.user_id is not null then 'admin' end, ur.role)
    from auth.users u
    left join public.admins a on a.user_id = u.id
    left join public.user_roles ur on ur.user_id = u.id
   where public.crm_full()
     and (a.user_id is not null or exists (select 1 from public.role_permissions rp where rp.role = ur.role and rp.module in ('crm','crm_own') and rp.allowed))
   order by 2;
$$;
revoke execute on function public.crm_staff() from public, anon;
grant execute on function public.crm_staff() to authenticated;

-- 5. Feed the CRM automatically ---------------------------------------------------
-- Every unclaimed coach becomes an outreach contact; claiming moves it to 'claimed'.
create or replace function public.crm_from_coach() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' and new.user_id is null then
    insert into public.crm_contacts (pipeline, stage, kind, name, sport, city, coach_id, source)
    select 'outreach', 'new', 'coach', new.full_name, s.name, ci.name, new.id, 'directory'
      from public.sports s left join public.cities ci on ci.id = new.city_id where s.id = new.sport_id
    on conflict (coach_id) do nothing;
  elsif tg_op = 'UPDATE' and old.user_id is null and new.user_id is not null then
    update public.crm_contacts set stage = 'claimed' where coach_id = new.id and pipeline = 'outreach' and stage <> 'claimed';
  end if;
  return new;
end $$;
create trigger crm_from_coach after insert or update of user_id on public.coaches for each row execute function public.crm_from_coach();

create or replace function public.crm_from_contact_message() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.crm_contacts (pipeline, stage, kind, name, email, source, notes)
  values ('lead', 'new', 'other', left(coalesce(nullif(btrim(new.name), ''), 'Website visitor'), 160), left(new.email, 200), 'contact form', left(new.message, 4000));
  return new;
end $$;
create trigger crm_from_contact_message after insert on public.contact_messages for each row execute function public.crm_from_contact_message();

create or replace function public.crm_from_nomination() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.crm_contacts (pipeline, stage, kind, name, sport, city, website, source, notes)
  values ('outreach', 'new', 'coach', left(new.coach_name, 160), left(new.sport, 60), left(new.city, 80), left(new.public_link, 300), 'nomination',
          left('Nominated: ' || coalesce(new.reason, ''), 4000));
  return new;
end $$;
create trigger crm_from_nomination after insert on public.nominations for each row execute function public.crm_from_nomination();

create or replace function public.crm_from_organisation() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.crm_contacts (pipeline, stage, kind, name, organisation, role_title, email, phone, website, org_id, source)
  values ('lead', 'new',
          case when new.org_type in ('academy','school','club','federation','company') then new.org_type else 'other' end,
          left(coalesce(new.rep_name, new.name), 160), left(new.name, 160), left(new.rep_role, 120), left(new.rep_email, 200), left(new.rep_phone, 40),
          left(new.website_url, 300), new.id, 'organisation sign-up');
  return new;
end $$;
create trigger crm_from_organisation after insert on public.organisations for each row execute function public.crm_from_organisation();

-- Backfill what already exists.
insert into public.crm_contacts (pipeline, stage, kind, name, sport, city, coach_id, source, created_by)
select 'outreach', case when c.user_id is null then 'new' else 'claimed' end, 'coach', c.full_name, s.name, ci.name, c.id, 'directory', null
  from public.coaches c join public.sports s on s.id = c.sport_id left join public.cities ci on ci.id = c.city_id
on conflict (coach_id) do nothing;
insert into public.crm_contacts (pipeline, stage, kind, name, email, source, notes, created_at, created_by)
select 'lead', case when m.handled_at is null then 'new' else 'in_progress' end, 'other', left(coalesce(nullif(btrim(m.name), ''), 'Website visitor'), 160), left(m.email, 200), 'contact form', left(m.message, 4000), m.created_at, null
  from public.contact_messages m;
insert into public.crm_contacts (pipeline, stage, kind, name, sport, city, website, source, notes, created_at, created_by)
select 'outreach', 'new', 'coach', left(n.coach_name, 160), left(n.sport, 60), left(n.city, 80), left(n.public_link, 300), 'nomination', left('Nominated: ' || coalesce(n.reason, ''), 4000), n.created_at, null
  from public.nominations n;
insert into public.crm_contacts (pipeline, stage, kind, name, organisation, role_title, email, phone, website, org_id, source, created_at, created_by)
select 'lead', case when o.status = 'verified' then 'won' else 'new' end,
       case when o.org_type in ('academy','school','club','federation','company') then o.org_type else 'other' end,
       left(coalesce(o.rep_name, o.name), 160), left(o.name, 160), left(o.rep_role, 120), left(o.rep_email, 200), left(o.rep_phone, 40), left(o.website_url, 300), o.id, 'organisation sign-up', o.created_at, null
  from public.organisations o;

-- 6. Dashboard -------------------------------------------------------------------------
create or replace function public.crm_dashboard() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare is_full boolean := public.crm_full(); me uuid := auth.uid(); today date := (now() at time zone 'Asia/Kolkata')::date; out jsonb;
begin
  if not public.crm_any() then raise exception 'not allowed' using errcode = '42501'; end if;
  select jsonb_build_object(
    'stages', coalesce((select jsonb_object_agg(pipeline || ':' || stage, n) from (
        select pipeline, stage, count(*) n from public.crm_contacts where is_full or owner_id = me group by 1, 2) x), '{}'),
    'due', (select count(*) from public.crm_contacts where (is_full or owner_id = me) and next_follow_up <= today and stage not in ('claimed','not_interested','won','lost','closed')),
    'unassigned', case when is_full then (select count(*) from public.crm_contacts where owner_id is null and stage in ('new','prospect')) end,
    'my_open_tasks', (select count(*) from public.crm_tasks where assignee = me and not done),
    'overdue_tasks', (select count(*) from public.crm_tasks where (is_full or assignee = me) and not done and due_on < today),
    'activity_7d', (select count(*) from public.crm_activities a where a.created_at > now() - interval '7 days' and (is_full or a.created_by = me)),
    'site', case when is_full then jsonb_build_object(
      'coaches', (select count(*) from public.coaches where status = 'published'),
      'claimed', (select count(*) from public.coaches where user_id is not null),
      'claims_30d', (select count(*) from public.coach_claims where created_at > now() - interval '30 days'),
      'enquiries_30d', (select count(*) from public.enquiries where created_at > now() - interval '30 days'),
      'views_30d', (select coalesce(sum(views), 0) from public.coach_views where day > (now() - interval '30 days')::date),
      'jobs_open', (select count(*) from public.jobs where status = 'approved' and expires_at > now()),
      'orgs_verified', (select count(*) from public.organisations where status = 'verified'),
      'orgs_pending', (select count(*) from public.organisations where status = 'pending'),
      'messages_open', (select count(*) from public.contact_messages where handled_at is null),
      'users', (select count(*) from public.user_roles)) end)
  into out;
  return out;
end $$;
revoke execute on function public.crm_dashboard() from public, anon;
grant execute on function public.crm_dashboard() to authenticated;
