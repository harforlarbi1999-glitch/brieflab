-- Run this entire file in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  plan text not null default 'free',
  credits integer not null default 3,
  created_at timestamp with time zone default now()
);

create table if not exists campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  product_name text not null,
  brand_name text not null,
  platform text not null,
  package_json jsonb,
  created_at timestamp with time zone default now()
);

-- Row Level Security: users can only see their own data
alter table profiles enable row level security;
alter table campaigns enable row level security;

create policy "Users can view their own profile"
  on profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on profiles for update
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on profiles for insert
  with check (auth.uid() = id);

create policy "Users can view their own campaigns"
  on campaigns for select
  using (auth.uid() = user_id);

create policy "Users can insert their own campaigns"
  on campaigns for insert
  with check (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────
-- AUTO-CREATE PROFILE ON SIGNUP
-- ─────────────────────────────────────────────────────────
-- This is the fix for "new signups don't receive any credits".
-- Previously the app tried to insert the profile row from the
-- browser right after signUp(), but Supabase's default setting
-- requires email confirmation, which means there is no active
-- session yet at that moment — so Row Level Security silently
-- blocked the insert and the user ended up with no profile row
-- at all (no credits, plan, etc).
--
-- The fix: a trigger that runs INSIDE the database, with elevated
-- privileges, the instant a new user is created in auth.users.
-- This always works regardless of email confirmation settings.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, plan, credits)
  values (new.id, new.email, 'free', 3)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Note: the server-side API routes use the SERVICE ROLE key, which
-- bypasses RLS entirely. RLS above only protects direct browser access.
