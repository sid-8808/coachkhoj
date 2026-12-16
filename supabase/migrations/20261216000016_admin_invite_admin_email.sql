-- Shared admin mailbox gets admin rights on first sign-in (magic link; no passwords on CoachKhoj).
insert into public.admin_invites (email) values ('admin@coachkhoj.com') on conflict do nothing;
insert into public.admins (user_id)
select u.id from auth.users u where lower(u.email) = 'admin@coachkhoj.com'
on conflict do nothing;
