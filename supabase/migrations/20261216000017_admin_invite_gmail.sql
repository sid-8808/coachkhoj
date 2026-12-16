-- Replace admin@coachkhoj.com with coachkhoj@gmail.com as the shared admin sign-in.
delete from public.admins a using auth.users u where a.user_id = u.id and lower(u.email) = 'admin@coachkhoj.com';
delete from public.admin_invites where email = 'admin@coachkhoj.com';
insert into public.admin_invites (email) values ('coachkhoj@gmail.com') on conflict do nothing;
insert into public.admins (user_id)
select u.id from auth.users u where lower(u.email) = 'coachkhoj@gmail.com'
on conflict do nothing;
