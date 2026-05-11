-- One-time: grant admin dashboard access to your account.
-- Run in Supabase SQL Editor after you have signed up once (so auth.users + profiles exist).
-- Replace the email with yours.

update public.profiles
set role = 'admin', updated_at = now()
where id = (select id from auth.users where lower(email) = lower('you@example.com'));

-- Verify:
-- select p.id, u.email, p.role from public.profiles p join auth.users u on u.id = p.id;
