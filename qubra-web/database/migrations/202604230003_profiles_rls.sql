-- ═══════════════════════════════════════════════════════════════
--  Migration 003: profiles table, RLS policies, auth sync trigger
--  Run in: Supabase Dashboard → SQL Editor
-- ═══════════════════════════════════════════════════════════════

-- 1. Create profiles table linked to auth.users
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  avatar_url  text,
  role        user_role not null default 'student',
  locale      text not null default 'ta-IN',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Trigger: keep updated_at current
drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function set_updated_at();

-- Index for fast role lookups (admin checks, RBAC)
create index if not exists idx_profiles_role on public.profiles(role);

-- 2. Enable Row Level Security
alter table public.profiles enable row level security;

-- 3. RLS Policies

-- Users can read their own profile
create policy "profiles: self select"
  on public.profiles for select
  using (auth.uid() = id);

-- Users can update their own profile (except role — that's admin-only)
create policy "profiles: self update"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    -- Prevent role self-escalation: new role must equal old role
    and role = (select role from public.profiles where id = auth.uid())
  );

-- Admins can read all profiles
create policy "profiles: admin select all"
  on public.profiles for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- Admins can update all profiles (for role management)
create policy "profiles: admin update all"  
  on public.profiles for update
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- Service role has full access (bypasses RLS automatically)
-- No explicit policy needed — service_role key skips RLS.

-- 4. Update the auth sync trigger to also populate profiles
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Upsert into our public users table
  insert into public.users (id, email, full_name, google_sub, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', null),
    coalesce(new.raw_user_meta_data->>'sub', null),
    'student'
  )
  on conflict (id) do update
    set
      email      = excluded.email,
      full_name  = coalesce(excluded.full_name, public.users.full_name),
      updated_at = now();

  -- Upsert into profiles table
  insert into public.profiles (id, full_name, role, locale)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', null),
    'student',
    coalesce(new.raw_user_meta_data->>'locale', 'ta-IN')
  )
  on conflict (id) do update
    set
      full_name  = coalesce(excluded.full_name, public.profiles.full_name),
      updated_at = now();

  return new;
end;
$$;

-- Re-create the trigger (replace old one from migration 002)
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_auth_user();

-- 5. Also sync existing auth.users that may already exist
-- (Safe to run multiple times)
insert into public.profiles (id, full_name, role)
select
  u.id,
  u.raw_user_meta_data->>'full_name',
  'student'
from auth.users u
where not exists (
  select 1 from public.profiles p where p.id = u.id
)
on conflict (id) do nothing;

-- 6. Helper function to get a user's role (used by backend API)
create or replace function public.get_user_role(user_id uuid)
returns user_role
language sql
security definer
set search_path = public
stable
as $$
  select role from public.profiles where id = user_id limit 1;
$$;
