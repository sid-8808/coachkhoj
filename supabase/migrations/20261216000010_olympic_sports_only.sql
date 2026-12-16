-- CoachKhoj now lists Olympic sports only (Paris 2024 + LA 2028 programme, plus karate and skating by owner decision).
-- Permanently removes non-Olympic sports and their coach profiles (claims, private rows, enquiries cascade).
-- Their photos in the coach-photos bucket are removed separately via the Storage API (SQL deletes are blocked).
do $$
declare doomed text[] := array[
  'body-building','kabaddi','yoga','chess','tchoukball','kho-kho','langadi','zumba','snooker','mallakhamb',
  'adventure-racing','ball-badminton','carrom','dodgeball','fitness','jump-rope','mixed-martial-arts','throwball',
  'dance-fitness','martial-arts','padel','pickleball'];
begin
  delete from public.coaches where sport_id in (select id from public.sports where slug = any(doomed));
  update public.posts set sport_id = null where sport_id in (select id from public.sports where slug = any(doomed));
  delete from public.sports where slug = any(doomed);
end $$;
