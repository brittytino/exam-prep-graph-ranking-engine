-- Migration: Auth sync trigger
-- Automatically syncs Supabase Auth users into the public `users` table on sign-up.
-- This ensures our RLS policies and business logic have a consistent user record.

-- Allow Supabase Auth to insert into our users table via service role
-- (Service role bypasses RLS, so this is safe)

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, role)
  values (
    new.id,
    new.email,
    'student'
  )
  on conflict (id) do update
    set email = excluded.email,
        updated_at = now();
  return new;
end;
$$;

-- Trigger: fires after every new user in auth.users
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_auth_user();

-- Update users primary key to allow sync with auth.users
-- NOTE: If deploying fresh, the users.id is already uuid — no change needed.
-- If an existing installation uses gen_random_uuid() as default, 
-- the upsert on "id" from Supabase Auth will work correctly.

-- Index for role-based queries (admin detection)
create index if not exists idx_users_role on public.users(role);

-- Clean up auth_otps periodically via a scheduled function (optional)
-- For free-tier: just rely on the expires_at + consumed_at columns
create index if not exists idx_auth_otps_cleanup 
  on auth_otps(expires_at) 
  where consumed_at is null;
