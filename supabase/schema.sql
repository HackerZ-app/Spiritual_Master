-- ============================================================================
-- Japa Spiritual Tracker — Phase 4 Supabase Schema
-- Run this in your Supabase SQL Editor to set up tables, triggers, RPCs, and RLS.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Profiles table
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Sadhaka',
  avatar_seed text not null default '',
  current_streak int not null default 0,
  longest_streak int not null default 0,
  total_rounds int not null default 0,
  total_points int not null default 0,
  is_sadhana_public boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists is_sadhana_public boolean not null default false;

-- Auto-create profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_name text;
begin
  raw_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    split_part(coalesce(new.email, 'Sadhaka'), '@', 1)
  );

  insert into public.profiles (id, display_name, avatar_seed)
  values (new.id, raw_name, new.id::text)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Daily Logs table
create table if not exists public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  log_date date not null,
  rounds_completed int not null default 0 check (rounds_completed >= 0),
  daily_goal int not null default 4 check (daily_goal >= 1),
  points_earned int not null default 0 check (points_earned >= 0),
  goal_met boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint daily_logs_user_date_unique unique (user_id, log_date)
);

create index if not exists idx_daily_logs_user_date
  on public.daily_logs (user_id, log_date desc);

-- 3. Sangha Posts table
create table if not exists public.sangha_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  rounds_shared int not null check (rounds_shared >= 0),
  daily_goal int not null check (daily_goal >= 1),
  streak_count int not null default 0 check (streak_count >= 0),
  reflection_note text null check (reflection_note is null or char_length(reflection_note) <= 140),
  haribol_count int not null default 0 check (haribol_count >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_sangha_posts_created_at
  on public.sangha_posts (created_at desc);

-- 4. Sangha Encouragements ("Haribol 🙏")
create table if not exists public.sangha_encouragements (
  post_id uuid not null references public.sangha_posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- Keep haribol_count in sync automatically via trigger
create or replace function public.sync_haribol_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT') then
    update public.sangha_posts
      set haribol_count = haribol_count + 1
      where id = new.post_id;
    return new;
  elsif (tg_op = 'DELETE') then
    update public.sangha_posts
      set haribol_count = greatest(0, haribol_count - 1)
      where id = old.post_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists on_sangha_encouragement_change on public.sangha_encouragements;
create trigger on_sangha_encouragement_change
  after insert or delete on public.sangha_encouragements
  for each row execute procedure public.sync_haribol_count();

-- Optional atomic RPC for toggling Haribol encouragement
create or replace function public.toggle_haribol(target_post_id uuid)
returns table (encouraged boolean, new_count int)
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  already_exists boolean;
begin
  if uid is null then
    raise exception 'Authentication required';
  end if;

  select exists (
    select 1 from public.sangha_encouragements
    where post_id = target_post_id and user_id = uid
  ) into already_exists;

  if already_exists then
    delete from public.sangha_encouragements
    where post_id = target_post_id and user_id = uid;
    encouraged := false;
  else
    insert into public.sangha_encouragements (post_id, user_id)
    values (target_post_id, uid);
    encouraged := true;
  end if;

  select haribol_count into new_count
  from public.sangha_posts
  where id = target_post_id;

  return next;
end;
$$;

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.daily_logs enable row level security;
alter table public.sangha_posts enable row level security;
alter table public.sangha_encouragements enable row level security;

-- Profiles: anyone can read, owners can insert/update their own
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Daily Logs: owners can read, insert, update, delete; public profiles' logs are readable
drop policy if exists "Users can view their own daily logs" on public.daily_logs;
drop policy if exists "Users can view own or public daily logs" on public.daily_logs;
create policy "Users can view own or public daily logs"
  on public.daily_logs for select
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.profiles p
      where p.id = daily_logs.user_id and p.is_sadhana_public = true
    )
  );

drop policy if exists "Users can insert their own daily logs" on public.daily_logs;
create policy "Users can insert their own daily logs"
  on public.daily_logs for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own daily logs" on public.daily_logs;
create policy "Users can update their own daily logs"
  on public.daily_logs for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own daily logs" on public.daily_logs;
create policy "Users can delete their own daily logs"
  on public.daily_logs for delete
  using (auth.uid() = user_id);

-- Sangha Posts: everyone can read, authenticated users can insert/update/delete their own
drop policy if exists "Sangha posts are viewable by everyone" on public.sangha_posts;
create policy "Sangha posts are viewable by everyone"
  on public.sangha_posts for select
  using (true);

drop policy if exists "Authenticated users can create sangha posts" on public.sangha_posts;
create policy "Authenticated users can create sangha posts"
  on public.sangha_posts for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own sangha posts" on public.sangha_posts;
create policy "Users can update their own sangha posts"
  on public.sangha_posts for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own sangha posts" on public.sangha_posts;
create policy "Users can delete their own sangha posts"
  on public.sangha_posts for delete
  using (auth.uid() = user_id);

-- Sangha Encouragements: everyone can read, authenticated users can toggle their own
drop policy if exists "Encouragements are viewable by everyone" on public.sangha_encouragements;
create policy "Encouragements are viewable by everyone"
  on public.sangha_encouragements for select
  using (true);

drop policy if exists "Users can add their own encouragement" on public.sangha_encouragements;
create policy "Users can add their own encouragement"
  on public.sangha_encouragements for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can remove their own encouragement" on public.sangha_encouragements;
create policy "Users can remove their own encouragement"
  on public.sangha_encouragements for delete
  using (auth.uid() = user_id);

-- ============================================================================
-- Role Grants (required for anon & authenticated PostgREST access)
-- ============================================================================

grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.sangha_posts, public.sangha_encouragements to anon, authenticated;
grant select, insert, update, delete on public.daily_logs to authenticated;
grant insert, update on public.profiles to authenticated;
grant insert, update, delete on public.sangha_posts to authenticated;
grant insert, delete on public.sangha_encouragements to authenticated;
-- Cleanup expired (>24h) Sangha posts to save storage
create or replace function public.cleanup_expired_sangha_posts()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.sangha_posts
  where created_at < now() - interval '24 hours';
end;
$$;

grant execute on function public.cleanup_expired_sangha_posts() to anon, authenticated;
grant execute on function public.toggle_haribol(uuid) to authenticated;

-- ============================================================================
-- Admin Dashboard RPC (strictly restricted to tarunkarma98@gmail.com)
-- ============================================================================

create or replace function public.get_admin_users()
returns table (
  user_id uuid,
  email text,
  display_name text,
  avatar_seed text,
  current_streak int,
  longest_streak int,
  total_rounds int,
  total_points int,
  is_sadhana_public boolean,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  caller_email text;
begin
  caller_email := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
  if caller_email <> 'tarunkarma98@gmail.com' then
    raise exception 'Admin access required';
  end if;

  return query
  select
    u.id as user_id,
    coalesce(u.email, '')::text as email,
    coalesce(p.display_name, split_part(coalesce(u.email, 'Sadhaka'), '@', 1))::text as display_name,
    coalesce(p.avatar_seed, '')::text as avatar_seed,
    coalesce(p.current_streak, 0)::int as current_streak,
    coalesce(p.longest_streak, 0)::int as longest_streak,
    coalesce(p.total_rounds, 0)::int as total_rounds,
    coalesce(p.total_points, 0)::int as total_points,
    coalesce(p.is_sadhana_public, false) as is_sadhana_public,
    u.created_at,
    u.last_sign_in_at,
    coalesce(p.updated_at, u.created_at) as updated_at
  from auth.users u
  left join public.profiles p on p.id = u.id
  order by u.created_at desc;
end;
$$;

revoke all on function public.get_admin_users() from public;
grant execute on function public.get_admin_users() to authenticated;
