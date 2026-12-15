-- Internal helpers are not part of the public API.
-- Trigger functions still fire: EXECUTE is only checked when a trigger is created.
revoke execute on function public.coaches_guard() from public, anon, authenticated;
revoke execute on function public.enquiries_guard() from public, anon, authenticated;
revoke execute on function public.is_privileged() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;
-- is_admin() stays callable: RLS policies evaluate it as the caller. It only reveals whether the caller is an admin.
-- claim_profile() stays callable by signed-in users on purpose.
