-- Approved courses for a published coach's public profile (no proof files, no pending/rejected items).
create or replace function public.coach_learning(p_coach uuid)
returns table (title text, provider text, topic text, sport_name text, url text, completed_on date)
language sql stable security definer set search_path = '' as $$
  select r.title, r.provider, r.topic, s.name, r.url, cc.completed_on
    from public.course_completions cc
    join public.coaches c on c.id = cc.coach_id and c.status = 'published'
    join public.learning_resources r on r.id = cc.resource_id
    left join public.sports s on s.id = r.sport_id
   where cc.coach_id = p_coach and cc.status = 'approved'
   order by cc.completed_on desc
$$;
grant execute on function public.coach_learning(uuid) to anon, authenticated;
