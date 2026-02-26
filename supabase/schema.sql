-- Enable uuid extension
create extension if not exists "uuid-ossp";

-- Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  avatar_url text,
  bio text,
  created_at timestamptz not null default now()
);

-- Reviews (one per user per game)
create table if not exists public.game_reviews (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  igdb_game_id int not null,
  rating int not null check (rating >= 1 and rating <= 10),
  title text,
  body text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, igdb_game_id)
);

-- Wishlist
create table if not exists public.wishlists (
  user_id uuid not null references auth.users(id) on delete cascade,
  igdb_game_id int not null,
  created_at timestamptz not null default now(),
  primary key (user_id, igdb_game_id)
);

-- Notifications
create table if not exists public.notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  payload jsonb not null default '{}'::jsonb,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- RLS
alter table public.profiles enable row level security;
alter table public.game_reviews enable row level security;
alter table public.wishlists enable row level security;
alter table public.notifications enable row level security;

-- Policies: profiles
create policy "profiles_select_public" on public.profiles
for select using (true);

create policy "profiles_insert_own" on public.profiles
for insert with check (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
for update using (auth.uid() = id);

-- Policies: reviews
create policy "reviews_select_public" on public.game_reviews
for select using (true);

create policy "reviews_insert_own" on public.game_reviews
for insert with check (auth.uid() = user_id);

create policy "reviews_update_own" on public.game_reviews
for update using (auth.uid() = user_id);

create policy "reviews_delete_own" on public.game_reviews
for delete using (auth.uid() = user_id);

-- Policies: wishlists
create policy "wishlists_select_own" on public.wishlists
for select using (auth.uid() = user_id);

create policy "wishlists_insert_own" on public.wishlists
for insert with check (auth.uid() = user_id);

create policy "wishlists_delete_own" on public.wishlists
for delete using (auth.uid() = user_id);

-- Policies: notifications
create policy "notifications_select_own" on public.notifications
for select using (auth.uid() = user_id);

create policy "notifications_update_own" on public.notifications
for update using (auth.uid() = user_id);
