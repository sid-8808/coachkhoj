-- Reviews guard: let the database owner insert/maintain reviews without a signed-in user.
create or replace function public.reviews_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if public.has_module('reviews') and tg_op = 'UPDATE' and new.status is distinct from old.status then
    new.reviewed_by := auth.uid(); new.reviewed_at := now();
    new.user_id := old.user_id; new.coach_id := old.coach_id; new.body := old.body; new.rating := old.rating; new.display_name := old.display_name;
    return new;
  end if;
  if public.is_privileged() and auth.uid() is null then return new; end if;
  if tg_op = 'UPDATE' then new.user_id := old.user_id; new.coach_id := old.coach_id; new.created_at := old.created_at; end if;
  if tg_op = 'INSERT' then new.user_id := auth.uid(); end if;
  new.status := 'pending'; new.moderation_note := null; new.reviewed_by := null; new.reviewed_at := null;
  return new;
end $$;
revoke execute on function public.reviews_guard() from public, anon, authenticated;
