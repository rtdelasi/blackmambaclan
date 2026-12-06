-- 001_core.sql
create extension if not exists "pgcrypto";

create type admin_role as enum ('editor','admin','super_admin');
create type member_status as enum ('active','inactive','alumni');
create type app_status as enum ('new','reviewing','accepted','rejected','waitlisted');
create type media_kind as enum ('image','video');
create type playstyle as enum ('possession','quick_counter','long_ball_counter','out_wide','long_ball');

create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- Admin users (linked to Supabase auth.users)
create table admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role admin_role not null default 'editor',
  created_at timestamptz not null default now()
);

create or replace function current_admin_role() returns admin_role
language sql stable security definer set search_path = public as $$
  select role from admin_profiles where user_id = auth.uid()
$$;

create or replace function is_staff() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_profiles where user_id = auth.uid())
$$;
create or replace function is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_profiles where user_id = auth.uid() and role in ('admin','super_admin'))
$$;
create or replace function is_super() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_profiles where user_id = auth.uid() and role = 'super_admin')
$$;

-- Members (gamers)
create table members (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  username text not null unique,                 -- gaming name
  full_name text,                                -- optional, private by default
  avatar_url text,
  clan_role text,                                -- e.g. Striker Lead, Midfield Anchor
  bio text,
  playstyle playstyle,
  favorite_formation text,                       -- e.g. 4-2-3-1
  efootball_id text,                             -- in-game ID (optional, admin-visible only if show_game_id false)
  show_game_id boolean not null default false,
  device text,
  team_strength int check (team_strength between 0 and 5000),
  division text,
  social_links jsonb not null default '{}'::jsonb,   -- {instagram, tiktok, youtube, whatsapp}
  status member_status not null default 'active',
  is_featured boolean not null default false,
  is_verified boolean not null default false,
  is_gamer_of_month boolean not null default false,
  joined_at date,
  sort_order int not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger members_updated before update on members for each row execute function set_updated_at();

-- Leaders
create table leaders (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  alias text not null,
  full_name text,
  avatar_url text,
  position text not null,                         -- Founder, Captain, Vice Captain, Recruiter ...
  bio text,
  responsibilities text[] not null default '{}',
  experience text,
  statement text,
  member_id uuid references members(id) on delete set null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger leaders_updated before update on leaders for each row execute function set_updated_at();

-- Tournaments
create table tournaments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  organizer text,
  starts_on date,
  ends_on date,
  result text,                                    -- Champions, Runners-up, Top 4 ...
  description text,
  cover_url text,
  is_published boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger tournaments_updated before update on tournaments for each row execute function set_updated_at();

-- Achievements
create table achievements (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  achieved_on date,
  category text not null default 'clan',          -- clan | individual | milestone | award
  tournament_id uuid references tournaments(id) on delete set null,
  image_url text,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger achievements_updated before update on achievements for each row execute function set_updated_at();

create table member_achievements (
  member_id uuid not null references members(id) on delete cascade,
  achievement_id uuid not null references achievements(id) on delete cascade,
  primary key (member_id, achievement_id)
);

-- Matches (optional MVP+, used by leaderboard and stats)
create table matches (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid references tournaments(id) on delete set null,
  member_id uuid references members(id) on delete set null,
  opponent text not null,
  our_score int not null check (our_score >= 0),
  their_score int not null check (their_score >= 0),
  played_on date not null,
  notes text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- Media
create table media (
  id uuid primary key default gen_random_uuid(),
  kind media_kind not null,
  title text not null,
  caption text,
  url text not null,                              -- storage URL (image) or video link
  thumbnail_url text,
  tournament_id uuid references tournaments(id) on delete set null,
  member_id uuid references members(id) on delete set null,
  tags text[] not null default '{}',
  is_published boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- Announcements
create table announcements (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  body text not null,
  cover_url text,
  is_pinned boolean not null default false,
  is_published boolean not null default false,
  publish_at timestamptz,
  author_id uuid references auth.users(id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger announcements_updated before update on announcements for each row execute function set_updated_at();

-- Recruitment applications
create table applications (
  id uuid primary key default gen_random_uuid(),
  gaming_username text not null check (char_length(gaming_username) between 2 and 40),
  efootball_id text,
  contact_whatsapp text not null check (char_length(contact_whatsapp) between 7 and 20),
  contact_email text,
  country text,
  competitive_level text not null,                -- casual | intermediate | competitive | elite
  division text,
  team_strength int check (team_strength between 0 and 5000),
  preferred_playstyle playstyle,
  preferred_formation text,
  experience text check (char_length(experience) <= 1500),
  why_join text check (char_length(why_join) <= 1500),
  extra_info text check (char_length(extra_info) <= 1500),
  status app_status not null default 'new',
  reviewer_notes text,                            -- private
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  ip_hash text,                                   -- hashed, for rate limiting only
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index applications_status_idx on applications(status, created_at desc);
create index applications_iphash_idx on applications(ip_hash, created_at desc);

-- Site settings (single row, key-value)
create table site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Audit log
create table audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,                           -- create | update | delete | status_change | purge_demo
  entity text not null,
  entity_id text,
  details jsonb,
  created_at timestamptz not null default now()
);
