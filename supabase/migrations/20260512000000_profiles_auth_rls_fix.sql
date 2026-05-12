-- Profiles auth hardening: self-insert RLS, idempotent signup trigger, client-callable backfill RPC.
-- Fixes: users with no profile row (trigger missed / legacy users), client cannot insert own row, infinite admin spinner.

-- ---------------------------------------------------------------------------
-- Idempotent signup trigger (avoid duplicate-user insert errors)
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Backfill missing profile for the current auth user (bypasses RLS)
-- ---------------------------------------------------------------------------
create or replace function public.ensure_own_profile()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  meta jsonb;
  em text;
begin
  if uid is null then
    return;
  end if;
  if exists (select 1 from public.profiles p where p.id = uid) then
    return;
  end if;
  select u.raw_user_meta_data, u.email into meta, em from auth.users u where u.id = uid;
  insert into public.profiles (id, full_name, role)
  values (
    uid,
    coalesce(meta->>'full_name', nullif(trim(split_part(coalesce(em, ''), '@', 1)), ''), 'User'),
    'user'
  )
  on conflict (id) do nothing;
end;
$$;

grant execute on function public.ensure_own_profile() to authenticated;

-- ---------------------------------------------------------------------------
-- Allow authenticated users to insert their own row (role must stay "user")
-- ---------------------------------------------------------------------------
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert
  to authenticated
  with check (
    auth.uid() = id
    and role = 'user'
  );
