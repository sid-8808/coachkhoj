-- Let the database owner / service role insert completions directly (maintenance); coaches still get forced 'pending'.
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
