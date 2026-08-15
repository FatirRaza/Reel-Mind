-- ============================================================
-- Reelmind database schema
-- Run this in the Supabase SQL editor (Project > SQL Editor > New query)
-- ============================================================

-- 1. Profiles: one row per auth user, tracks plan + Stripe linkage
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  plan text not null default 'free' check (plan in ('free', 'premium')),
  stripe_customer_id text,
  stripe_subscription_id text,
  plan_renews_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create a profile row whenever a new auth user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Videos: every generation request + result
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  prompt text not null,
  duration_seconds int not null,
  status text not null default 'processing' check (status in ('processing', 'completed', 'failed')),
  video_url text,
  thumbnail_url text,
  created_at timestamptz not null default now()
);

alter table public.videos enable row level security;

create policy "Users can view own videos"
  on public.videos for select
  using (auth.uid() = user_id);

create policy "Users can insert own videos"
  on public.videos for insert
  with check (auth.uid() = user_id);

create policy "Users can update own videos"
  on public.videos for update
  using (auth.uid() = user_id);

-- 3. Helper view: how many videos a user generated today (for the free-plan
--    3-per-day limit). Uses the user's request timezone-agnostic UTC day.
create or replace view public.videos_today as
select user_id, count(*) as count_today
from public.videos
where created_at >= date_trunc('day', now())
group by user_id;

-- 4. Plan limits are enforced in application code (see lib/plans.ts),
--    this table just documents them for reference / future admin UI.
create table if not exists public.plan_limits (
  plan text primary key,
  max_duration_seconds int not null,
  max_videos_per_day int
);

insert into public.plan_limits (plan, max_duration_seconds, max_videos_per_day)
values
  ('free', 180, 3),
  ('premium', 2400, null)
on conflict (plan) do update
  set max_duration_seconds = excluded.max_duration_seconds,
      max_videos_per_day = excluded.max_videos_per_day;
