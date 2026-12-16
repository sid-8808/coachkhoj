-- Details needed to email about a course completion: callable by the coach who owns it, or by an admin.
-- Returns the coach's sign-in email (not visible to the public).
create or replace function public.completion_notice_info(p_completion uuid)
returns table (coach_name text, coach_email text, course_title text, provider text, status text, review_note text,
               learning_badge text, learning_badge_code uuid, learning_courses smallint)
language sql stable security definer set search_path = '' as $$
  select c.full_name, u.email::text, r.title, r.provider, cc.status, cc.review_note,
         c.learning_badge, c.learning_badge_code, c.learning_courses
    from public.course_completions cc
    join public.coaches c on c.id = cc.coach_id
    join public.learning_resources r on r.id = cc.resource_id
    left join auth.users u on u.id = c.user_id
   where cc.id = p_completion
     and (cc.user_id = auth.uid() or public.is_admin())
$$;
revoke execute on function public.completion_notice_info(uuid) from public, anon;
grant execute on function public.completion_notice_info(uuid) to authenticated;
