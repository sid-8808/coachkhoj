-- Enquiry rule checks "published" through a function, since visitors can no longer read the coaches table.
create or replace function public.is_published_coach(p_coach uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.coaches c where c.id = p_coach and c.status = 'published')
$$;
revoke execute on function public.is_published_coach(uuid) from public;
grant execute on function public.is_published_coach(uuid) to anon, authenticated;
drop policy if exists "adults can enquire to a published coach" on public.enquiries;
create policy "adults can enquire to a published coach"
  on public.enquiries for insert to anon, authenticated
  with check (sender_is_adult and notice_version is not null and public.is_published_coach(coach_id));
