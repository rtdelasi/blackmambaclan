# BLACK MAMBA CLAN — Website Specification & Antigravity Build Guide

> eFootball Mobile clan website. Part project specification, part step-by-step development manual.
> Keep this file open beside Antigravity IDE. Copy one phase prompt at a time. Do not skip checkpoints.

**How to use this document**

1. Read Sections 1–15 once (the specification). They are the source of truth.
2. Do Phase 1 and Phase 2 first. Phase 2 installs the rule files that make every later prompt shorter and safer.
3. For each phase: check prerequisites, paste the prompt, review the agent's plan, let it build, run the validation list, pass the checkpoint, then move on.
4. If something breaks, use the Recovery Prompts in Appendix A. Do not paste a bigger prompt on top of a broken state.

**Open items you must resolve (the guide proceeds with placeholders until you do)**

| Item | Why it matters | Placeholder used |
|---|---|---|
| Logo file | The logo was not attached when this guide was written, so exact brand colors were not sampled. | Phase 3 has a step where the agent reads your logo from `/public/brand/` and corrects the color tokens. Put the logo there before Phase 3. |
| Clan slogan | Hero copy | `STRIKE FIRST. STRIKE CLEAN.` (editable in admin, stored in `site_settings`) |
| Clan history, founding date, real stats | About page and stats | Clearly labelled demo content (`is_demo = true`) |
| Domain name | Deployment | Free Vercel subdomain until you buy one |
| Social links | Footer, profiles | WhatsApp, Discord, YouTube, TikTok, Instagram fields in `site_settings` |

---

## 1. Project Overview

BLACK MAMBA CLAN is a competitive eFootball Mobile clan. The website is its public headquarters: it presents the clan like a professional esports organization, showcases every player and leader, celebrates achievements, recruits new players, and is fully manageable by clan admins without touching code.

**Scope:** a public website plus a secure admin dashboard, backed by a database and file storage.

**Primary audiences**

- Visitors and rival clans: want to see strength, roster, results.
- Prospective recruits: want requirements and an easy application.
- Current members: want recognition, a profile, visibility.
- Admins and leaders: want to manage everything from a phone or laptop.

## 2. Product Vision

A premium, dark, intimidating-but-clean esports presence. It should feel like a pro organization, not a template. Core messages: competitive excellence, unity and brotherhood, dominance, professionalism, individual talent, organized leadership.

**Design principles**

1. Restraint over flash. Black space, silver and white accents, one signature glow derived from the logo.
2. Content is the hero: player faces, trophies, match moments.
3. Every element works. No dead links, no fake buttons.
4. Mobile first. Most eFootball Mobile players and visitors will be on phones, and many on slower connections.
5. Motion with purpose. Animation signals state or hierarchy, never decoration.

## 3. Functional Requirements

### 3.1 Public site

| ID | Requirement |
|---|---|
| F-HOME | Homepage: hero (logo, name, slogan, CTAs), intro, featured players, leadership strip, animated stats, achievements highlights, latest announcements, media highlights, recruitment CTA, footer. |
| F-PLAYERS | Roster page with search (name/username), filters (role, playstyle, status), sort, featured players, responsive cards. |
| F-PLAYER | Player profile page `/players/[slug]`: username, avatar, role, bio, playstyle, favorite formation, achievements, trophies, stats, social links, status, join date. |
| F-LEADERS | Leadership page with profile cards and a detail view (bio, responsibilities, experience, achievements, statement). |
| F-ABOUT | History, origin, mission, vision, values, competitive philosophy, culture, structure, what makes the clan different. |
| F-HOF | Achievements and Hall of Fame: tournament wins, awards, individual honors, milestones timeline, champion profiles, featured rivalries. |
| F-RECRUIT | Requirements, expectations, eligibility, validated application form, confirmation screen. |
| F-MEDIA | Gallery of images, embedded videos (YouTube/TikTok links), filters by type and tournament, lightbox. |
| F-NEWS | Announcements list and detail pages. |
| F-RANK | Clan leaderboard (essential tier, simple version). |

### 3.2 Admin

| ID | Requirement |
|---|---|
| A-AUTH | Email and password login, optional Google login, session in HTTP-only cookies. |
| A-MEMBERS | Create, edit, deactivate, delete members. Upload avatar. Toggle featured. |
| A-LEADERS | Create, edit, reorder leaders. |
| A-ACH | Publish achievements and tournaments; attach members. |
| A-MEDIA | Upload images, add video links, tag, publish/unpublish. |
| A-APPS | Review applications: list, filter by status, view detail, change status, add private notes, convert accepted application into a member in one click. |
| A-NEWS | Create, schedule, publish, pin announcements. |
| A-SITE | Edit clan info, slogan, social links, stats overrides. |
| A-USERS | Super admin invites and manages admin users and roles. |
| A-DEMO | One-click purge of demo data. |
| A-AUDIT | Audit log of admin actions (who changed what). |

## 4. Non-Functional Requirements

- **Performance:** Largest Contentful Paint under 2.5 s on a mid-range phone on 4G. Images served through `next/image`, converted to WebP/AVIF, lazy loaded below the fold. Target Lighthouse mobile score 90+.
- **Security:** Row Level Security on every table. Service role key only on the server. Input validation on client and server. Rate limiting and spam protection on the application form. Strict file upload limits.
- **Accessibility:** WCAG 2.2 AA contrast, keyboard navigation, visible focus, `prefers-reduced-motion` respected, alt text on all images.
- **Responsiveness:** 360 px phones up to wide desktops. No horizontal scroll.
- **Maintainability:** TypeScript strict, modular components, one implementation per feature, documented in `docs/`.
- **Cost:** Free tiers (Vercel Hobby, Supabase Free) must be enough at launch.
- **SEO and sharing:** Per-page metadata, Open Graph images for players and news.
- **Resilience:** Friendly empty, loading, and error states everywhere.

## 5. Website Sitemap

```
/                      Home
/about                 About the clan
/players               Roster (search, filter)
/players/[slug]        Player profile
/leadership            Leadership
/leadership/[slug]     Leader profile
/hall-of-fame          Achievements and Hall of Fame
/hall-of-fame/[slug]   Tournament / achievement detail
/media                 Media and highlights
/news                  Announcements
/news/[slug]           Announcement detail
/leaderboard           Clan rankings
/recruit               Recruitment + application
/recruit/thanks        Confirmation
/login                 Admin login (not linked in public nav)
/admin                 Dashboard
/admin/members
/admin/leaders
/admin/achievements
/admin/tournaments
/admin/media
/admin/applications
/admin/news
/admin/site
/admin/users
/admin/audit
```

## 6. User Roles and Permissions

| Role | Public site | Members/Leaders | Achievements/Media/News | Applications | Site settings | Users | Purge demo |
|---|---|---|---|---|---|---|---|
| Visitor | Read published | — | — | Submit only | — | — | — |
| Editor | Read | Edit | Create/edit | — | — | — | — |
| Admin | Read | Full | Full | Review | Edit | — | — |
| Super admin | Read | Full | Full | Full | Full | Manage | Yes |

Role is stored in `admin_profiles.role`. Enforced twice: in RLS policies (database) and in server actions/middleware (application).

## 7. Design System

> Colors below are provisional. Phase 3 samples the real logo and adjusts tokens. Everything is defined as CSS variables so one edit re-themes the site.

**Color tokens**

| Token | Value | Use |
|---|---|---|
| `--bg` | `#050506` | page background |
| `--surface-1` | `#0B0C0E` | sections |
| `--surface-2` | `#111317` | cards |
| `--surface-3` | `#171A1F` | raised/hover |
| `--border` | `#23272E` | hairlines |
| `--silver` | `#C9CDD2` | secondary text, icons |
| `--white` | `#F5F6F7` | primary text |
| `--muted` | `#7D838C` | tertiary text |
| `--glow` | `rgba(220,226,235,0.35)` | logo-inspired glow |
| `--accent` | taken from logo (fallback `#E8ECF2`) | one signature highlight |
| `--danger` / `--success` | `#E5484D` / `#30A46C` | states only |

**Typography** (via `next/font`): display `Barlow Condensed` (700/800, uppercase, wide tracking) for headings and big numbers; body `Inter`; mono `JetBrains Mono` for stats and tags. Fluid type scale with `clamp()`.

**Components:** buttons (primary solid silver-white, secondary outline, ghost), cards with 1 px border and subtle top-edge highlight, angled corner cut (clip-path) as a recurring motif, badges, tags, stat tiles, avatar frames, section headers with a thin line and index number, modal/lightbox, toasts, skeleton loaders, form fields with clear error states.

**Glow and borders:** glow only on focus, hover, hero logo and the featured card. Never on body text.

**Motion:** 150–250 ms for hover; 400–700 ms for scroll reveals; stagger lists at 60 ms; page transitions under 300 ms; all disabled or reduced under `prefers-reduced-motion`.

**Spacing:** 4 px base; section padding `clamp(64px, 10vw, 128px)`; max content width 1200 px.

**Image treatment:** players on dark gradient frames, desaturated slightly with a vignette; consistent 4:5 portrait ratio for cards, 16:9 for media.

## 8. UI/UX Specifications (summary per page)

- **Home:** full-viewport hero with logo glow, slogan, two CTAs (Join the Clan, Meet the Roster). Animated stats strip (members, wins, tournaments, win rate). Featured players carousel. Leadership strip. Hall of Fame teaser. Latest news (3). Media row. Recruitment banner. Footer.
- **Players:** sticky filter bar, grid 1/2/3/4 columns by breakpoint, card shows avatar, username, role, playstyle chip, featured star. Hover lifts card and reveals formation.
- **Player profile:** large avatar, name and role, stat tiles, bio, achievements list, trophies, links, "Back to roster", prev/next player.
- **Leadership:** larger cards, role-first hierarchy (Founder/Captain at top).
- **Hall of Fame:** timeline plus trophy grid, champion spotlight.
- **Recruit:** requirement checklist beside a multi-step form (3 steps), progress indicator, inline validation, success page.
- **Media:** masonry grid, filter chips, lightbox with keyboard support, video modal.
- **Admin:** left sidebar (collapsible to bottom tab bar on mobile), data tables with search, forms in drawers or pages, confirmation dialogs for destructive actions, toasts, unsaved-changes warning.

## 9. Feature Breakdown

**Essential (MVP, must ship):** homepage, roster and profiles, leadership, about, Hall of Fame, recruitment form and review, media gallery, news, admin CMS with auth and roles, demo data purge, SEO basics, responsive and accessible UI.

**Strongly recommended (build in Phase 12):** clan leaderboard, animated stats, gamer of the month, featured players manager, member verification badge (admin-assigned), audit log, simple player comparison.

**Optional future:** match history with scores and screenshots, rivalries pages, Discord/WhatsApp bot notifications, player self-service profile editing, public tournament brackets, PWA install, multi-language, merchandise.

Rule: nothing is added unless it serves recruitment, recognition, or clan management.

## 10. Recommended Technology Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | Server components give fast loads and SEO; one codebase for site and admin. |
| Styling | **Tailwind CSS** with CSS variable tokens | Fast, consistent, easy for an AI agent to keep consistent. |
| Motion | **Motion (framer-motion)** | Declarative scroll and layout animation, respects reduced motion. |
| Forms | **React Hook Form + Zod** | One schema validates client and server. |
| Backend / DB / Auth / Storage | **Supabase** (Postgres, Auth, Storage, RLS) | Free tier is enough, RLS gives database-level security, no separate server to run. |
| Supabase client | `@supabase/ssr` | Cookie-based sessions for the App Router. |
| Icons | `lucide-react` | Light, consistent. |
| Hosting | **Vercel** | Zero-config Next.js deploys, preview URLs. |
| Spam protection | Honeypot + DB-backed rate limit (Cloudflare Turnstile as optional upgrade) | Free and simple. |
| Testing | Vitest (units), Playwright (key flows) | Enough to catch regressions. |

Not chosen on purpose: a separate Node/Express API (needless complexity), a headless CMS (Supabase plus a custom admin already covers needs), paid media hosts (Supabase Storage plus `next/image` is enough).

## 11. System Architecture

```
Browser
  │
  ├── Public pages (React Server Components) ──► Supabase (anon key, RLS: read published only)
  │
  ├── Application form ──► Server Action ──► validates (Zod) ──► rate limit ──► insert application
  │
  └── /admin (middleware-protected)
        └── Server Actions / Route Handlers
              ├── check session + role
              ├── write via Supabase (user session, RLS enforced)
              └── service role client ONLY for: inviting admins, purging demo data, storage cleanup
Supabase Storage buckets: avatars, media (public read, admin write)
```

**Folder structure**

```
/app
  (public)/...           public routes
  (admin)/admin/...      admin routes
  api/                   only where Route Handlers are needed
/components
  ui/                    primitives (Button, Card, Badge, Input, Modal, Toast)
  site/                  public components (Hero, PlayerCard, StatsStrip ...)
  admin/                 admin components (DataTable, FormDrawer ...)
/lib
  supabase/              client.ts, server.ts, admin.ts, middleware.ts
  validation/            Zod schemas
  queries/               typed data access functions
  utils/
/supabase
  migrations/            numbered SQL files
  seed/                  demo seed (is_demo = true)
/docs                    PROGRESS.md, ARCHITECTURE.md, DECISIONS.md, TESTING.md
/public/brand            logo files
/.agents/rules           Antigravity rule files
```

## 12. Database Schema

Run as numbered migrations. All tables have RLS enabled. `is_demo` marks seeded data so it can be purged.

```sql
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
```

```sql
-- 002_rls.sql
alter table admin_profiles      enable row level security;
alter table members             enable row level security;
alter table leaders             enable row level security;
alter table tournaments         enable row level security;
alter table achievements        enable row level security;
alter table member_achievements enable row level security;
alter table matches             enable row level security;
alter table media               enable row level security;
alter table announcements       enable row level security;
alter table applications        enable row level security;
alter table site_settings       enable row level security;
alter table audit_log           enable row level security;

-- Public read (published/active only)
create policy members_public_read on members for select using (status = 'active');
create policy leaders_public_read on leaders for select using (is_active);
create policy tournaments_public_read on tournaments for select using (is_published);
create policy achievements_public_read on achievements for select using (is_published);
create policy member_ach_public_read on member_achievements for select using (true);
create policy matches_public_read on matches for select using (true);
create policy media_public_read on media for select using (is_published);
create policy announcements_public_read on announcements for select
  using (is_published and (publish_at is null or publish_at <= now()));
create policy settings_public_read on site_settings for select using (true);

-- Staff read everything (including drafts/inactive)
create policy members_staff_read on members for select using (is_staff());
create policy leaders_staff_read on leaders for select using (is_staff());
create policy tournaments_staff_read on tournaments for select using (is_staff());
create policy achievements_staff_read on achievements for select using (is_staff());
create policy media_staff_read on media for select using (is_staff());
create policy announcements_staff_read on announcements for select using (is_staff());

-- Staff (editor+) write content
create policy members_staff_write on members for all using (is_staff()) with check (is_staff());
create policy leaders_staff_write on leaders for all using (is_staff()) with check (is_staff());
create policy tournaments_staff_write on tournaments for all using (is_staff()) with check (is_staff());
create policy achievements_staff_write on achievements for all using (is_staff()) with check (is_staff());
create policy member_ach_staff_write on member_achievements for all using (is_staff()) with check (is_staff());
create policy matches_staff_write on matches for all using (is_staff()) with check (is_staff());
create policy media_staff_write on media for all using (is_staff()) with check (is_staff());
create policy announcements_staff_write on announcements for all using (is_staff()) with check (is_staff());

-- Site settings: admin+ write
create policy settings_admin_write on site_settings for all using (is_admin()) with check (is_admin());

-- Applications: anyone may insert as 'new' only; admin+ reads/updates; super deletes
create policy applications_public_insert on applications for insert
  with check (status = 'new' and reviewer_notes is null and reviewed_by is null);
create policy applications_admin_read on applications for select using (is_admin());
create policy applications_admin_update on applications for update using (is_admin()) with check (is_admin());
create policy applications_super_delete on applications for delete using (is_super());

-- Admin profiles: staff read own, super manages all
create policy admin_profiles_self_read on admin_profiles for select using (user_id = auth.uid() or is_super());
create policy admin_profiles_super_write on admin_profiles for all using (is_super()) with check (is_super());

-- Audit log: admin+ read; inserts happen via server (staff)
create policy audit_admin_read on audit_log for select using (is_admin());
create policy audit_staff_insert on audit_log for insert with check (is_staff());
```

```sql
-- 003_storage.sql  (run in Supabase SQL editor)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
 ('avatars','avatars', true, 2097152, array['image/jpeg','image/png','image/webp']),
 ('media','media', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "public read avatars" on storage.objects for select using (bucket_id = 'avatars');
create policy "public read media"   on storage.objects for select using (bucket_id = 'media');
create policy "staff write avatars" on storage.objects for insert with check (bucket_id = 'avatars' and public.is_staff());
create policy "staff update avatars" on storage.objects for update using (bucket_id = 'avatars' and public.is_staff());
create policy "staff delete avatars" on storage.objects for delete using (bucket_id = 'avatars' and public.is_staff());
create policy "staff write media"   on storage.objects for insert with check (bucket_id = 'media' and public.is_staff());
create policy "staff update media"  on storage.objects for update using (bucket_id = 'media' and public.is_staff());
create policy "staff delete media"  on storage.objects for delete using (bucket_id = 'media' and public.is_staff());
```

**Computed clan stats** (no stats table to keep in sync): a view built from members, achievements and matches.

```sql
-- 004_views.sql
create or replace view clan_stats as
select
  (select count(*) from members where status = 'active')                      as active_members,
  (select count(*) from achievements where is_published)                      as total_achievements,
  (select count(*) from tournaments where is_published)                       as tournaments_entered,
  (select count(*) from matches where our_score > their_score)                as wins,
  (select count(*) from matches)                                              as matches_played;

create or replace view member_leaderboard as
select m.id as member_id, m.slug, m.username, m.avatar_url,
  count(x.id)                                         as played,
  count(*) filter (where x.our_score > x.their_score) as wins,
  count(*) filter (where x.our_score = x.their_score) as draws,
  count(*) filter (where x.our_score < x.their_score) as losses,
  coalesce(sum(x.our_score),0)                        as goals_for,
  coalesce(sum(x.their_score),0)                      as goals_against
from members m left join matches x on x.member_id = m.id
where m.status = 'active'
group by m.id;
```

**Data flow:** public pages call typed functions in `/lib/queries` using the anon key, so RLS returns only published/active rows. Admin screens call server actions that validate with Zod, re-check the role, write through the user's session (RLS enforces again), write an `audit_log` row, then `revalidatePath` so the public site updates.

## 13. Security and Authentication Design

- Supabase Auth with email/password; sessions in HTTP-only cookies via `@supabase/ssr`; PKCE for OAuth.
- No public sign-up. Admins are invited by a super admin. First super admin is created by one manual SQL insert into `admin_profiles`.
- `middleware.ts` guards `/admin/**`, redirecting unauthenticated users to `/login`. Every server action re-checks the session and role (middleware alone is not enough).
- RLS enabled on all tables; policies above. Two-account isolation test is a required checkpoint in Phase 13.
- `SUPABASE_SERVICE_ROLE_KEY` is server-only, never prefixed `NEXT_PUBLIC_`, used only in `lib/supabase/admin.ts`.
- Application form: Zod validation, honeypot field, per-IP-hash rate limit (max 3 per hour), length limits, no HTML rendered from user input.
- Uploads: allowed MIME types and size limits at bucket level and in the UI; filenames randomized.
- Security headers in `next.config` (CSP, X-Frame-Options, Referrer-Policy, Permissions-Policy).
- Markdown/body content rendered through a sanitizer.
- Secrets live in `.env.local` and Vercel env vars; `.env.local` is git-ignored; a `.env.example` documents names only.
- Private data (full name, game ID when `show_game_id = false`, application contact details) never reaches public queries: public queries use explicit column lists.

## 14. Admin Dashboard Specifications

- **Dashboard home:** counts (members, new applications, drafts), latest applications, quick actions (Add member, Post announcement, Upload media).
- **Tables:** search, status filter, pagination (20 per page), sort, row actions, bulk deactivate.
- **Forms:** autosave off (explicit Save), field-level errors, unsaved-changes prompt, image upload with preview and crop to 4:5, slug auto-generated and editable.
- **Applications workflow:** New → Reviewing → Accepted / Waitlisted / Rejected. Private notes. "Convert to member" pre-fills a member form from the application. Optional copy-to-clipboard WhatsApp reply templates for each outcome.
- **Safety:** confirmation modal for delete, soft deactivate preferred over delete, audit log entry for every mutation.
- **Mobile admin:** bottom tab bar, large touch targets, single-column forms.

## 15. Implementation Roadmap

| Phase | Outcome | Rough effort |
|---|---|---|
| 1 | Plan locked, docs created | 1 session |
| 2 | App boots, rules installed, Supabase connected | 1 |
| 3 | Design system and brand tokens | 1–2 |
| 4 | Layout, nav, homepage with demo data | 2 |
| 5 | Roster and profiles | 2 |
| 6 | Leadership | 1 |
| 7 | Hall of Fame | 1–2 |
| 8 | Recruitment form (stores to DB) | 1–2 |
| 9 | Media | 1–2 |
| 10 | Real database and auth wired | 2 |
| 11 | Admin CMS | 3–4 |
| 12 | Advanced features, polish | 2 |
| 13 | Security hardening | 1–2 |
| 14 | Responsive and accessibility | 1–2 |
| 15 | Testing and performance | 1–2 |
| 16 | Deploy | 1 |

One "session" means one focused sitting with Antigravity. Phases 4–9 may be built against demo data in `/lib/demo` first, then Phase 10 swaps in the database. Exception: if you prefer, run Phase 10 right after Phase 2 and build every page on live data. The guide's order is chosen so you see visuals early.

---

# 16. SEQUENTIAL ANTIGRAVITY PROMPTS

## 16.0 Universal rules (installed in Phase 2, so you do not repeat them)

Phase 2 creates `.agents/rules/` files that Antigravity loads automatically (Antigravity reads `AGENTS.md`, `GEMINI.md`, and flat `.md` files in `.agents/rules/`). Every phase prompt below begins with "Follow all rules in .agents/rules" and adds its own specifics. The rules cover the whole of Section 10 of your brief: inspect first, plan before building, incremental work, consistent architecture, no unnecessary dependencies, reuse components, never overwrite working functionality without justification, modular code, demo data flagged `is_demo`, verify after each major step, fix errors before moving on, no fake buttons or dead links, forms must validate and submit, no competing implementations, and keep `docs/PROGRESS.md` current.

**Tip for every phase:** tell Antigravity to start in Planning mode and show you the plan. Skim it. If it proposes new libraries or rewrites, push back before approving.

---

## PHASE 1 — Project planning, architecture, requirements

**Objectives:** create the project folder and the planning documents; no application code yet.

**Before starting:** Antigravity installed, an empty folder named `black-mamba-clan`, this guide saved inside it as `docs/BUILD_GUIDE.md`, logo files saved to `public/brand/` (`logo.png` or `.svg`; add a transparent version if you have one).

**Prompt**

```text
ROLE: Senior software architect for the BLACK MAMBA CLAN website (eFootball Mobile gaming clan).

CONTEXT: The full specification is in docs/BUILD_GUIDE.md, Sections 1 to 15. Read it completely before doing anything. The logo is in public/brand/. This phase produces PLANNING DOCUMENTS ONLY. Do not scaffold the app and do not install packages.

TASKS
1. Inspect the project folder. Report what exists.
2. Read docs/BUILD_GUIDE.md fully. List any contradictions or gaps you notice and how you resolved them.
3. Create these files:
   - docs/ARCHITECTURE.md: stack, folder structure, data flow, auth flow, how public pages and admin share the database (summarize from the guide, do not contradict it).
   - docs/DECISIONS.md: a table of decisions (framework, DB, auth, styling, animation, forms, hosting) with the reason and rejected alternatives.
   - docs/PROGRESS.md: a checklist with all 16 phases, each with sub-items, all unchecked, plus sections "Completed", "In progress", "Known issues", "Demo data to remove before launch".
   - docs/TESTING.md: an empty template with sections per phase for manual test checklists.
   - docs/DESIGN_BRIEF.md: study the logo image in public/brand/. Describe its shapes, symbolism, dominant colors (give hex values you measured or estimated and say which), and propose how it shapes the visual language (motifs, glow, angles). Do NOT invent colors you cannot justify from the image.
4. In docs/PROGRESS.md mark Phase 1 tasks as done only for work you actually completed.

CONSTRAINTS: No code. No new dependencies. Do not modify docs/BUILD_GUIDE.md.

OUTPUT: A short summary listing the files created and any open questions for me.
```

**Expected files:** `docs/ARCHITECTURE.md`, `DECISIONS.md`, `PROGRESS.md`, `TESTING.md`, `DESIGN_BRIEF.md`.

**Success looks like:** all five docs exist, the design brief cites real colors from your logo, and PROGRESS.md lists all 16 phases.

**Checkpoint:** read `DESIGN_BRIEF.md`. If the colors or description do not match your logo, tell the agent and have it redo that file before Phase 2.

---

## PHASE 2 — Project setup and technology configuration

**Objectives:** working Next.js project, tooling, rule files, Supabase connection, migrations applied.

**Before starting:** Phase 1 passed. A free Supabase project created (note the project URL, anon key, and service role key). Node 20+ installed.

**Prompt**

```text
Start in Planning mode. First read docs/BUILD_GUIDE.md (Sections 10 to 13), docs/ARCHITECTURE.md, docs/DECISIONS.md and docs/PROGRESS.md. Inspect the current folder before changing anything.

GOAL: Scaffold the project and the tooling. No page design yet.

STEPS
1. Scaffold Next.js (App Router, TypeScript strict, Tailwind, ESLint, src-less layout using /app) in the CURRENT folder without deleting docs/ or public/brand/. If the scaffold tool refuses a non-empty folder, scaffold in a temp folder and move files in, preserving docs/ and public/.
2. Install ONLY these dependencies: @supabase/supabase-js, @supabase/ssr, zod, react-hook-form, @hookform/resolvers, motion, lucide-react, clsx, tailwind-merge. Dev: vitest, @playwright/test, prettier. Justify any addition beyond this list in docs/DECISIONS.md before installing.
3. Create the folder structure from docs/ARCHITECTURE.md (components/ui, components/site, components/admin, lib/supabase, lib/validation, lib/queries, lib/utils, lib/demo, supabase/migrations, supabase/seed).
4. Create .agents/rules/ with these flat files (Antigravity only reads immediate .md children):
   - 00-workflow.md: always inspect existing code first; plan before implementing; build incrementally; never overwrite working functionality without stating why; no unnecessary dependencies; reuse components in components/ui; one implementation per feature; update docs/PROGRESS.md after each task; fix errors before continuing; run npx tsc --noEmit and npm run lint after every major change and report results.
   - 10-quality.md: no fake buttons, dead links or placeholder-only UI; every form validates (Zod, client and server) and submits to a real handler; handle loading, empty and error states; keep files small and modular; TypeScript strict, no any.
   - 20-data.md: demo data lives in lib/demo and in supabase/seed with is_demo = true; never mix demo and production data silently; public queries use explicit column lists, never select *; service role key only in lib/supabase/admin.ts and only on the server.
   - 30-design.md: use only design tokens (CSS variables) and components in components/ui; no hard-coded colors; respect prefers-reduced-motion; mobile first.
   Also create AGENTS.md at the project root that tells the agent to read these rules and docs/PROGRESS.md at the start of every task.
5. Create lib/supabase/client.ts (browser), server.ts (server components and actions, cookie based via @supabase/ssr), admin.ts (service role, server only, import "server-only"), and middleware helper. Create .env.example with NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_SITE_URL, IP_HASH_SALT. Ensure .env.local is in .gitignore. DO NOT ask me to paste keys into chat; tell me which values to put in .env.local.
6. Write the SQL migrations exactly as given in docs/BUILD_GUIDE.md Section 12 into supabase/migrations/001_core.sql, 002_rls.sql, 003_storage.sql, 004_views.sql. Do not alter the logic. If you find a real bug, list it and propose a fix; do not silently change it.
7. Add scripts: "typecheck": "tsc --noEmit", "test": "vitest run", "format": "prettier --write .".
8. Create a minimal app/page.tsx that renders "BLACK MAMBA CLAN" and a server-side check that confirms the Supabase connection (show "DB connected" or a readable error).
9. git init if not already a repository, add a sensible .gitignore, make an initial commit.

VERIFY: npm run typecheck, npm run lint, npm run build all pass; npm run dev loads the page.

REPORT: files created, versions installed, and the manual steps I must do (apply migrations in Supabase SQL editor in order, create .env.local).
```

**Expected output:** running app, `.agents/rules/*`, `AGENTS.md`, `lib/supabase/*`, migrations, `.env.example`.

**Your manual steps:** paste the four SQL files into Supabase SQL editor in order (001, 002, 003, 004). Create `.env.local` with your keys. Create your own user in Supabase Auth, then run:

```sql
insert into admin_profiles (user_id, display_name, role)
values ('<your-auth-user-uuid>', 'Your Name', 'super_admin');
```

**Success looks like:** build passes, home page shows "DB connected".

**Checkpoint:** `npm run build` clean; the DB check shows connected; the four rule files exist in `.agents/rules/`.

---

## PHASE 3 — Design system and global styling

**Objectives:** brand tokens from the real logo, typography, base components.

**Before starting:** Phase 2 passed; logo in `public/brand/`.

**Prompt**

```text
Follow all rules in .agents/rules. Start in Planning mode. Read docs/DESIGN_BRIEF.md, docs/BUILD_GUIDE.md Sections 2, 7 and 8, and inspect app/globals.css, tailwind config, and components/ui before changing anything.

GOAL: Build the BLACK MAMBA CLAN design system. No full pages yet, only a living style guide page.

1. BRAND SAMPLING: Look at the logo in public/brand/. Confirm or correct the color tokens in Section 7 of the guide using colors actually present in the logo. Record final values in docs/DESIGN_BRIEF.md under "Final tokens". Create optimized logo variants if needed (header size, favicon, OG image 1200x630 on black) and wire up the favicon and metadata.
2. TOKENS: Define all color, spacing, radius, shadow and glow tokens as CSS variables in app/globals.css and map them in Tailwind. Dark theme only. Body background must be --bg.
3. FONTS: Use next/font for Barlow Condensed (display), Inter (body), JetBrains Mono (mono). Define a fluid type scale with clamp().
4. COMPONENTS in components/ui (each typed, accessible, using tokens only): Button (primary, secondary, ghost, sizes, loading state, works as link), Card (with top-edge highlight and optional angled corner), Badge, Tag, Input, Textarea, Select, Checkbox, Label with error text, Modal/Dialog (focus trap, ESC to close), Toast system, Skeleton, SectionHeader (index number + line + title), StatTile, Avatar frame, EmptyState, ErrorState, Container, Section wrapper with scroll reveal (using motion, disabled for prefers-reduced-motion).
5. UTILITIES: a cn() helper, a Reveal component, and a useReducedMotion wrapper.
6. STYLE GUIDE PAGE: app/(dev)/styleguide/page.tsx showing every component and state. Add a guard so it returns 404 in production.
7. Add a subtle global background treatment (very faint noise or grid plus a radial glow top center) in one reusable component, performant on mobile (no heavy blur layers, no video).

CONSTRAINTS: no new dependencies; no hard-coded hex values outside globals.css; keep glow usage limited to focus, hover, hero and featured elements.

VERIFY: typecheck, lint, build; open /styleguide at 360px, 768px and 1280px widths and describe what you see; run a contrast check on text tokens against backgrounds and report ratios (target 4.5:1+).

Update docs/PROGRESS.md and docs/TESTING.md (Phase 3 manual checklist).
```

**Expected files:** `components/ui/*`, `app/globals.css`, `app/(dev)/styleguide/page.tsx`, updated `DESIGN_BRIEF.md`.

**Success looks like:** a style guide page that looks like a premium dark esports kit and uses colors from your logo.

**Checkpoint:** open `/styleguide` on your phone and laptop. Check buttons, focus rings (press Tab), modal (ESC closes), and that nothing scrolls sideways.

---

## PHASE 4 — Navigation, layout, and homepage

**Objectives:** site shell and a complete homepage using demo data.

**Before starting:** Phase 3 checkpoint passed.

**Prompt**

```text
Follow all rules in .agents/rules. Plan first. Read docs/BUILD_GUIDE.md Sections 3.1, 5 and 8 and inspect components/ui, app/, and lib/demo before changing anything. Reuse existing UI components; do not create duplicates.

GOAL: Build the public layout and the homepage.

1. DEMO DATA: create lib/demo/*.ts with realistic, clearly fake sample data (12 members, 5 leaders, 6 achievements, 4 tournaments, 6 media items, 4 announcements, stats). Every record must carry isDemo: true and the placeholder names must be obviously fictional. Create lib/queries/*.ts that currently return demo data behind typed async functions with the SAME signatures they will have when backed by Supabase in Phase 10. Add a visible, removable "DEMO DATA" marker in docs/PROGRESS.md.
2. LAYOUT: app/(public)/layout.tsx with a sticky header (logo, nav: Home, About, Players, Leadership, Hall of Fame, Media, News, and a highlighted "Join" button), mobile slide-over menu with focus trap and body scroll lock, active-link state, and a footer (logo, nav columns, social links from site settings placeholder, copyright, a small "Admin" link that is not shown in the main nav). Header becomes slightly opaque after scrolling.
3. HOMEPAGE sections in order: Hero (logo with glow, clan name, slogan STRIKE FIRST. STRIKE CLEAN. as a placeholder from site settings, intro line, CTAs "Join the Clan" -> /recruit and "Meet the Roster" -> /players); Animated stats strip (count-up on view, uses clan stats); About teaser; Featured players (carousel with keyboard and swipe support); Leadership strip; Hall of Fame highlights; Latest news (3); Media highlights (4); Recruitment CTA banner; footer.
4. Every link must route to an existing page. Create minimal placeholder pages for routes in the sitemap that do not exist yet, each using the shared layout, a PageHeader, and an EmptyState that says "Coming in a later phase" ONLY in dev (in production these routes must not 404, so make them render the proper empty state text). Track these placeholders in docs/PROGRESS.md.
5. SEO: metadata, Open Graph, sitemap.ts and robots.ts.
6. Loading and error boundaries: app/(public)/loading.tsx, error.tsx, not-found.tsx styled to match.
7. Performance: use next/image with width/height or fill+sizes, priority only on the hero logo, lazy load below the fold.

VERIFY: typecheck, lint, build; test at 360, 768, 1280 widths; confirm no horizontal scroll, mobile menu works by keyboard, and all homepage links resolve. Run Lighthouse (mobile) if available and report scores.

Update docs/PROGRESS.md and docs/TESTING.md.
```

**Expected files:** `app/(public)/layout.tsx`, `app/(public)/page.tsx`, `components/site/*` (Header, Footer, Hero, StatsStrip, FeaturedPlayers, LeadershipStrip, NewsPreview, MediaPreview, RecruitBanner), `lib/demo/*`, `lib/queries/*`.

**Success looks like:** a homepage that immediately says "organized, competitive clan", fast on mobile, every link working.

**Checkpoint:** click every link on the homepage and the footer. Open it on a real phone. Confirm the stats animate once and not on every scroll.

---

## PHASE 5 — Gamers portfolio and individual profiles

**Objectives:** roster with search and filters, player profile pages.

**Before starting:** Phase 4 passed.

**Prompt**

```text
Follow all rules in .agents/rules. Plan first. Read docs/BUILD_GUIDE.md Sections 3.1 (F-PLAYERS, F-PLAYER), 8 and 12 (members table). Inspect lib/queries, lib/demo, components/site and components/ui first. Reuse PlayerCard if it already exists from Phase 4; extend it, do not duplicate.

GOAL: Build /players and /players/[slug].

1. DATA ACCESS: in lib/queries/members.ts provide getMembers({search, role, playstyle, status, featuredOnly, sort, page}), getMemberBySlug(slug), getFeaturedMembers(), getAdjacentMembers(slug). Use explicit column lists. Do not expose full_name or efootball_id unless show_game_id is true (still demo-backed for now).
2. /players: PageHeader, sticky filter bar (search by username with debounce, filter by clan role, playstyle, status; sort by name, join date, featured first), results count, responsive grid (1/2/3/4 columns), skeleton loading, EmptyState when no matches with a "Clear filters" button. Filters must live in the URL query string so results are shareable and back/forward works. Pagination or "Load more" with 12 per page.
3. PlayerCard: 4:5 avatar frame with graceful fallback (initials monogram on tokens) when avatar_url is missing, username, clan role, playstyle badge, featured star, verified check, hover reveals favorite formation, entire card is one accessible link.
4. /players/[slug]: hero with large avatar, username, role, status badge, joined date; stat tiles (team strength, division, playstyle, formation); bio; achievements list linked to /hall-of-fame; trophies; social links (open in new tab with rel="noopener noreferrer"; only render links that exist); previous/next player; "Back to roster". generateStaticParams plus generateMetadata with a per-player Open Graph title/description. Unknown slug -> not-found page.
5. Formation display: a small visual pitch diagram component that draws the player's formation (e.g. 4-3-3) using SVG and tokens; supports common formations; if unknown, hides gracefully.
6. Featured players on the home page must use getFeaturedMembers().

CONSTRAINTS: no new dependencies; keep one PlayerCard; keep filter logic in one hook/utility.

VERIFY: typecheck, lint, build. Manual tests: search "a", filter by playstyle, combine filters, reload page keeps filters, empty result state, invalid slug 404, keyboard-only navigation, 360px layout.

Update docs/PROGRESS.md and docs/TESTING.md.
```

**Expected files:** `app/(public)/players/page.tsx`, `players/[slug]/page.tsx`, `components/site/PlayerCard.tsx`, `FormationPitch.tsx`, `PlayerFilters.tsx`, `lib/queries/members.ts`.

**Success looks like:** every demo player has a polished profile; filters are fast and shareable.

**Checkpoint:** run the manual tests above yourself; copy a filtered URL into a new tab and confirm it restores the same results.

---

## PHASE 6 — Leadership portfolio

**Objectives:** leadership listing and leader profile pages.

**Before starting:** Phase 5 passed.

**Prompt**

```text
Follow all rules in .agents/rules. Plan first. Read docs/BUILD_GUIDE.md Sections 3.1 (F-LEADERS) and 12 (leaders table). Inspect existing components so you reuse Avatar, Card, Badge and the profile layout patterns from Phase 5.

GOAL: Build /leadership and /leadership/[slug].

1. lib/queries/leaders.ts: getLeaders() ordered by sort_order, getLeaderBySlug(slug).
2. /leadership: authoritative layout. The top-ranked leader (lowest sort_order) is shown as a larger spotlight card; the rest in a grid. Card shows image, alias, position, one-line statement excerpt. A short "How the clan is run" structure section with a simple SVG hierarchy diagram built from the leaders data (no hard-coded names).
3. /leadership/[slug]: image, alias, position, biography, responsibilities as a clean list, gaming experience, achievements, personal statement as a styled pull quote, and a link to the leader's player profile if member_id is set. Previous/next leader.
4. Fallbacks: missing image monogram, missing sections hidden not blank, 404 for unknown slug, metadata and Open Graph.
5. Update home page LeadershipStrip to use getLeaders().

CONSTRAINTS: reuse components; no new dependencies; no hard-coded leader content in components.

VERIFY: typecheck, lint, build, 360px layout, keyboard navigation, missing-field handling (temporarily remove a field from one demo record and confirm the page still looks correct, then restore it).

Update docs/PROGRESS.md and docs/TESTING.md.
```

**Success looks like:** leaders feel authoritative; the page degrades gracefully with missing data.

**Checkpoint:** remove one field from a demo leader, reload, confirm no blank gaps, then restore.

---

## PHASE 7 — Achievements and Hall of Fame

**Objectives:** prestige pages: trophies, timeline, champion spotlight.

**Before starting:** Phase 6 passed.

**Prompt**

```text
Follow all rules in .agents/rules. Plan first. Read docs/BUILD_GUIDE.md Sections 3.1 (F-HOF), 8 and 12 (achievements, tournaments, member_achievements). Inspect components/site and lib/queries first.

GOAL: Build /hall-of-fame and /hall-of-fame/[slug] (tournament or achievement detail), plus /about.

1. lib/queries/achievements.ts: getAchievements({category, year, featured}), getAchievementBySlug, getTournaments, getTournamentBySlug, getMilestonesTimeline. Include linked members per achievement.
2. /hall-of-fame sections: hero with total trophies counter; Champion Spotlight (featured achievement, large); Trophy Cabinet grid filterable by category (clan, individual, award, milestone) and year; Milestones timeline (vertical on mobile, alternating on desktop) with scroll reveal; Featured Rivalries (a simple card pattern using tournaments or announcements tagged rivalry; if none exist, hide the section, do not show empty UI); Champions list linking to player profiles.
3. Detail page: title, date, description, tournament, image, members involved with avatars linking to their profiles, related media if any.
4. /about: history timeline, origin and purpose, mission, vision, values (cards), competitive philosophy, culture, organizational structure (reuse the leadership hierarchy component), and "What makes us different". All copy comes from lib/demo/about.ts clearly marked as placeholder; structure it so that Phase 10 moves it into site_settings JSON editable from admin.
5. Metadata and Open Graph for each page. Empty states for no achievements.

CONSTRAINTS: single Timeline component reused on both pages; no new dependencies; animations respect reduced motion.

VERIFY: typecheck, lint, build; test filters, empty filter result, 360px timeline layout, keyboard navigation.

Update docs/PROGRESS.md and docs/TESTING.md.
```

**Checkpoint:** every trophy card opens a working detail page; the timeline reads well on a phone.

---

## PHASE 8 — Recruitment system

**Objectives:** requirements page, validated multi-step application form, confirmation, real submission handler (writes to DB in Phase 10; stored locally in dev until then).

**Before starting:** Phase 7 passed.

**Prompt**

```text
Follow all rules in .agents/rules. Plan first. Read docs/BUILD_GUIDE.md Sections 3.1 (F-RECRUIT), 12 (applications table) and 13 (application form protections). Inspect components/ui form components and lib/validation first.

GOAL: Build /recruit and /recruit/thanks with a real, validated submission pipeline.

1. lib/validation/application.ts: a single Zod schema that mirrors the applications table constraints exactly (lengths, optional fields, enums for competitive_level, playstyle). Export the inferred type. This schema is used by BOTH the client form and the server action.
2. /recruit page: requirements and expectations (from lib/demo/recruitment.ts, placeholder text marked as such), eligibility checklist, then the form.
3. FORM (React Hook Form + zodResolver), 3 steps with progress indicator and per-step validation: Step 1 Identity (gaming username, eFootball ID optional, WhatsApp number, email optional, country); Step 2 Competitive profile (level, division, team strength, preferred playstyle, preferred formation); Step 3 Story (experience, why join, extra info with character counters) plus a consent checkbox that the clan may contact them. Back/Next preserves values. Final review screen before submit. Disable submit while pending, show inline errors, focus the first invalid field.
4. SERVER ACTION submitApplication(formData): re-validate with the same Zod schema; reject if the hidden honeypot field is filled (return success-looking response without storing); compute ip_hash = sha256(ip + IP_HASH_SALT) and allow at most 3 submissions per ip_hash per hour; trim and strip control characters; return typed results {ok:true} or {ok:false, fieldErrors}. For now, until the database is wired in Phase 10, write to the applications table if Supabase is configured; otherwise fall back to a clearly labelled dev-only JSON file under .data/ (git-ignored) so the flow is fully testable. Do not leave both paths active in production: the fallback must be disabled when NODE_ENV is production.
5. /recruit/thanks: confirmation page that says what happens next and links back home; direct visits without a submission redirect to /recruit.
6. Accessibility: labels, aria-describedby for errors, autocomplete attributes, numeric inputmode, large touch targets.

CONSTRAINTS: no new dependencies; no client-only validation; never log personal data.

VERIFY: typecheck, lint, build; test valid submit, each invalid field, honeypot path, rate limit (4th submit within an hour is rejected with a friendly message), refresh on /recruit/thanks, keyboard-only completion, 360px layout.

Update docs/PROGRESS.md and docs/TESTING.md.
```

**Checkpoint:** submit the form yourself, then confirm the record exists (Supabase table or the dev file). Try 4 submissions to see the rate limit.

---

## PHASE 9 — Media and highlights

**Objectives:** gallery, video embeds, lightbox.

**Before starting:** Phase 8 passed.

**Prompt**

```text
Follow all rules in .agents/rules. Plan first. Read docs/BUILD_GUIDE.md Sections 3.1 (F-MEDIA), 12 (media table). Inspect components/ui Modal and lib/queries first and reuse them.

GOAL: Build /media and update homepage media highlights.

1. lib/queries/media.ts: getMedia({kind, tournamentId, memberId, tag, page}), getFeaturedMedia().
2. /media: filter chips (All, Images, Videos, by tournament), masonry-style responsive grid (CSS columns or grid, no extra library), lazy loaded thumbnails with fixed aspect ratios to avoid layout shift, load more.
3. Lightbox for images: opens in the shared Modal, arrow keys and swipe to navigate, ESC to close, focus returns to the trigger, shows caption and linked tournament/player.
4. Video support: store a URL; build a helper that detects YouTube and TikTok links and renders a privacy-friendly click-to-load embed (show the thumbnail first and only load the iframe after the user clicks). Reject unsupported hosts at validation level (put the allowed-host check in lib/validation/media.ts so the admin form in Phase 11 reuses it).
5. Empty and error states; metadata.

CONSTRAINTS: no new dependencies; no autoplaying media; each image has alt text derived from title/caption.

VERIFY: typecheck, lint, build; test filters, lightbox keyboard control, video click-to-load, slow network throttling for layout shift, 360px layout.

Update docs/PROGRESS.md and docs/TESTING.md.
```

**Checkpoint:** lightbox works with keyboard and swipe; no iframes load until clicked (check the Network tab).

---

## PHASE 10 — Database integration and authentication

**Objectives:** replace demo queries with Supabase; real login; seeding.

**Before starting:** Phases 1–9 passed; migrations applied; your super admin row exists.

**Prompt**

```text
Follow all rules in .agents/rules. Plan first and show me the plan. Read docs/BUILD_GUIDE.md Sections 12 and 13, docs/ARCHITECTURE.md, and inspect ALL files in lib/queries, lib/demo, lib/supabase and middleware before changing anything. This phase replaces the data source only. Do NOT change page layouts or components except where required by typing.

GOAL: Wire the app to Supabase and add admin authentication.

1. TYPES: generate or hand-write typed Database types from supabase/migrations (prefer the Supabase CLI type generation if available; otherwise write them manually in lib/supabase/types.ts) and use them in the clients.
2. QUERIES: reimplement every function in lib/queries/* against Supabase using the server client, keeping signatures IDENTICAL so no page code changes. Use explicit column lists. Convert row naming to the existing camelCase shapes in one mapper layer per entity. Keep the demo implementation available behind an env flag USE_DEMO_DATA=true for local UI work, defaulting to false. Verify there is exactly ONE implementation path per query function (the flag selects, it does not duplicate logic everywhere).
3. SEED: create supabase/seed/demo_seed.sql that inserts the demo content with is_demo = true, plus a script npm run seed:demo that applies it via the service-role client. Make it idempotent (upsert by slug).
4. SITE SETTINGS: move slogan, about copy, recruitment requirements, social links and stats overrides into site_settings (key/value JSON) with typed getters in lib/queries/settings.ts and safe defaults when a key is missing.
5. AUTH: /login page (email + password, optional Google button only if the provider is configured), server action signIn/signOut, generic error message that does not reveal whether the email exists, redirect to /admin on success. middleware.ts protects /admin/** and refreshes the session. A helper requireStaff()/requireAdmin()/requireSuper() in lib/auth.ts that server actions must call. If a logged-in user has no admin_profiles row, sign them out and show "not authorized".
6. Placeholder /admin page that shows the logged-in admin's name and role and a sign-out button.
7. REVALIDATION: tag/path strategy documented in docs/ARCHITECTURE.md so Phase 11 mutations update public pages.

VERIFY: typecheck, lint, build. Test: public pages render real seeded data; USE_DEMO_DATA flag toggles correctly; logged-out access to /admin redirects to /login; wrong password shows a generic error; a valid user without admin_profiles is rejected; sign out clears session. Report any query that returned fewer or different fields than before and fix it.

Update docs/PROGRESS.md (mark demo data now lives in the database as is_demo = true) and docs/TESTING.md.
```

**Checkpoint:** all public pages show database content, `/admin` is unreachable logged out, and login works for your account only.

---

## PHASE 11 — Admin dashboard and content management

**Objectives:** full CMS for every entity.

**Before starting:** Phase 10 passed.

**Prompt**

```text
Follow all rules in .agents/rules. Plan first and show me the plan; this is a large phase, so propose how you will split it into sub-steps (11a members, 11b leaders, 11c achievements and tournaments, 11d media, 11e applications, 11f news, 11g site settings, 11h users, audit, demo purge) and build ONE sub-step at a time, running verification after each and updating docs/PROGRESS.md before starting the next. Read docs/BUILD_GUIDE.md Sections 3.2, 6, 13 and 14. Inspect lib/auth.ts, lib/validation, components/ui and middleware first.

GOAL: Build the admin dashboard at /admin.

SHARED FOUNDATION (build first and reuse everywhere)
- Admin layout: sidebar on desktop, bottom tab bar on mobile, breadcrumb, user menu with sign out, role-aware navigation (hide items the role cannot use; the server still enforces).
- Generic building blocks in components/admin: DataTable (search, filter, sort, pagination, row actions, empty/loading/error states), FormShell (field errors, pending state, unsaved-changes warning), ConfirmDialog for destructive actions, ImageUploader (preview, 4:5 crop for avatars, size/MIME limits matching the buckets, random filenames, deletes the old file when replaced), SlugField (auto from title, editable, uniqueness check), StatusBadge.
- Every mutation is a server action that: calls requireStaff/requireAdmin/requireSuper, validates with a Zod schema in lib/validation, writes through the user session, writes an audit_log row, and calls revalidatePath for affected public routes. Return typed {ok} or {ok:false, fieldErrors}.

SECTIONS
11a Members: list, create, edit, deactivate/reactivate (prefer over delete), delete (super/admin with confirm), toggle featured/verified/gamer-of-month (only one gamer-of-month at a time, enforce in the action), reorder, avatar upload, link achievements.
11b Leaders: CRUD, reorder with up/down buttons (no drag library), responsibilities as repeatable list input, link to member.
11c Achievements and tournaments: CRUD, attach members (multi-select), cover image, publish toggle, featured toggle.
11d Media: upload images (multiple), add video links using the host validation from Phase 9, tags, publish toggle, delete with storage cleanup.
11e Applications: list with status filter and counts, detail view, status changes, private notes, "Convert to member" (pre-fills member form, then marks the application accepted and links it in notes), copy-to-clipboard WhatsApp reply templates for accepted, waitlisted, rejected. Admin or super only. Contact details are never shown to editors.
11f Announcements: CRUD, markdown body with sanitized preview, pin, schedule publish_at, draft/published.
11g Site settings: slogan, clan info, about content, requirements, social links, stats overrides. Admin or super.
11h Users (super only): invite admin by email (uses admin.ts service role inside a server-only action, creates admin_profiles row), change role, remove. A super admin cannot demote or delete themselves if they are the last super admin.
11i Audit log viewer (admin or super) and Demo data purge (super only): shows counts of is_demo rows per table, requires typing "PURGE DEMO" to confirm, deletes only is_demo = true rows and their storage objects, writes an audit entry.

CONSTRAINTS: no new dependencies unless unavoidable (justify in DECISIONS.md first); no client-side-only permission checks; no hard deletes without confirmation; reuse components; do not alter public page layouts.

VERIFY after EACH sub-step: typecheck, lint, build, and exercise create, edit, validation error, delete/deactivate, and confirm the public page updates after revalidation. Test as editor, admin and super roles; confirm editors cannot reach applications, settings or users even by typing the URL.

Update docs/PROGRESS.md and docs/TESTING.md after each sub-step.
```

**Checkpoint:** add a real member from your phone, upload a photo, see them on `/players` immediately, deactivate them, see them disappear. Log in as a test editor and confirm `/admin/applications` is blocked.

---

## PHASE 12 — Advanced features and animations

**Objectives:** the features that make the site stand out, then motion polish.

**Before starting:** Phase 11 passed.

**Prompt**

```text
Follow all rules in .agents/rules. Plan first. Read docs/BUILD_GUIDE.md Section 9 (Strongly recommended features). Inspect existing queries, components and admin forms before changing anything.

GOAL: Add these features, each minimal and complete:
1. /leaderboard: clan leaderboard from the member_leaderboard view (played, wins, draws, losses, goals for/against, points = 3*wins + draws, win rate). Sortable columns, top 3 podium component, mobile card layout instead of a wide table. Empty state if no matches.
2. MATCH ENTRY in admin: admin form to add/edit/delete matches (member, opponent, scores, date, tournament, notes) with audit logging; recent results list on the player profile (last 5) and a simple W/D/L form guide strip.
3. GAMER OF THE MONTH: highlight on the home page using members.is_gamer_of_month; admin toggle already exists.
4. PLAYER COMPARISON: /players/compare?a=slug&b=slug with two selectors, side-by-side stat tiles and formation pitches; entry point button on player profiles. Server-rendered from URL params.
5. VERIFIED BADGE: display is_verified consistently with a tooltip explaining what verification means (admin-assigned).
6. ANIMATION POLISH (purposeful only): consistent scroll reveal via the existing Reveal, staggered card entrances, animated count-up (once), page transition fade under 300ms, hover lift on cards, animated underline on nav links, skeleton shimmer. Everything disabled/reduced under prefers-reduced-motion. No animation may delay content from being readable. Remove any animation that causes layout shift.

CONSTRAINTS: no new dependencies; features must degrade gracefully when data is missing; no duplicate implementations of tables or cards.

VERIFY: typecheck, lint, build; test each feature with and without data; measure that Lighthouse mobile performance did not drop by more than 3 points versus the Phase 4 baseline; test reduced-motion setting.

Update docs/PROGRESS.md and docs/TESTING.md.
```

**Checkpoint:** enter three matches in admin; the leaderboard, player form strip, and homepage stats update.

---

## PHASE 13 — Security, validation, and error handling

**Objectives:** audit and harden everything.

**Before starting:** Phase 12 passed.

**Prompt**

```text
Follow all rules in .agents/rules. This is a SECURITY AUDIT plus fixes. Plan first. Read docs/BUILD_GUIDE.md Section 13 and supabase/migrations/002_rls.sql and 003_storage.sql. Inspect the whole codebase before changing anything. Do not change behavior that works unless it is a security problem; list each change with the reason.

TASKS
1. RLS AUDIT: confirm every table has RLS enabled (write and run a query against pg_tables/pg_policies and include the output in docs/SECURITY_AUDIT.md). Review each policy for unintended exposure, in particular that applications, audit_log and admin_profiles are not publicly readable and that public queries cannot read draft or inactive rows.
2. TWO-ACCOUNT TEST: write a documented manual or scripted test: as an editor and as an anonymous visitor, attempt to read applications, edit site_settings, list admin_profiles, update another table directly through the Supabase client; all must fail. Record results.
3. SECRETS: grep the repository and the client bundle for the service role key and any server-only imports in client components; confirm "server-only" is imported in lib/supabase/admin.ts; confirm .env.local is ignored and .env.example contains names only.
4. INPUT VALIDATION: every server action validates with Zod server-side; unknown fields stripped; string lengths capped; URLs validated (http/https only); slugs restricted to [a-z0-9-]; markdown sanitized on render; no dangerouslySetInnerHTML unless sanitized and justified.
5. UPLOADS: verify MIME and size limits at bucket level and in UI; filenames randomized; no SVG uploads.
6. RATE LIMITING: confirm application rate limit; add basic rate limiting to login (e.g. 5 failed attempts per IP hash per 15 minutes, using a small table or Supabase's built-in protections if configured; document which).
7. HEADERS: add security headers in next.config (Content-Security-Policy that allows only self, Supabase storage host, YouTube/TikTok embed hosts and Google Fonts if used; X-Frame-Options or frame-ancestors; Referrer-Policy; Permissions-Policy; X-Content-Type-Options). Verify nothing breaks (fonts, images, embeds, Supabase calls).
8. ERROR HANDLING: custom error boundaries for public and admin, no stack traces or raw database errors shown to users, server actions return friendly messages, errors logged server-side without personal data.
9. DEPENDENCY CHECK: run npm audit, report and fix high/critical issues that have safe fixes.
10. Write docs/SECURITY_AUDIT.md summarizing findings, fixes, and remaining risks.

VERIFY: typecheck, lint, build; re-run the two-account test after fixes; click through the whole site to confirm the CSP did not break anything.
```

**Checkpoint:** read `SECURITY_AUDIT.md`. The two-account test must show every forbidden action failing. Do not proceed until it does.

---

## PHASE 14 — Responsive optimization and accessibility

**Objectives:** flawless on phones; WCAG 2.2 AA.

**Before starting:** Phase 13 passed.

**Prompt**

```text
Follow all rules in .agents/rules. Plan first. Inspect every route in app/ and components/ before changing anything. Fix problems with the smallest change possible and avoid redesigns.

TASKS
1. RESPONSIVE PASS: test every public and admin route at 360, 390, 768, 1024, 1280 and 1536 pixel widths and in landscape on a phone size. Fix horizontal overflow, clipped text, tiny tap targets (minimum 44 by 44 px), sticky elements covering content, images with wrong aspect ratios, and tables that need card layouts on mobile. Record each fix in docs/TESTING.md.
2. ACCESSIBILITY PASS: semantic landmarks (header, nav, main, footer), one h1 per page and logical heading order, visible focus styles on every interactive element, skip-to-content link, alt text on images (decorative images get empty alt), labelled form fields with associated errors, aria-live for toasts, modals trap focus and restore it, keyboard operation for carousel, lightbox, menus and admin tables, color is never the only indicator.
3. CONTRAST: verify all text and UI component contrast meets AA (4.5:1 text, 3:1 large text and UI) using the tokens; adjust muted text tokens if needed in globals.css only.
4. MOTION: confirm prefers-reduced-motion disables parallax, count-ups, large transitions and auto-advancing carousels.
5. TOUCH: no hover-only information; hover reveals must also be available on focus and tap.
6. If axe, Lighthouse or Playwright accessibility tooling is available, run it and report results per page; otherwise perform and document a manual audit.

VERIFY: typecheck, lint, build; provide a table of routes versus pass/fail for responsive and accessibility checks, and fix all failures.
```

**Checkpoint:** use the whole site with only the keyboard, and again on your actual phone. Nothing should trap you or overflow.

---

## PHASE 15 — Testing, debugging, performance optimization

**Objectives:** automated tests on critical paths and a performance budget.

**Before starting:** Phase 14 passed.

**Prompt**

```text
Follow all rules in .agents/rules. Plan first. Inspect existing tests, scripts and docs/TESTING.md before changing anything.

TASKS
1. UNIT TESTS (Vitest): Zod schemas (application, member, media URL host check), slug generator, ip hash helper, leaderboard points calculation, query mappers. Target meaningful coverage of logic, not a vanity percentage.
2. E2E TESTS (Playwright) for critical flows: home loads; roster search and filter; player profile opens; recruit form happy path and validation errors; login failure and success; admin create member then see it publicly; editor cannot access applications. Use a dedicated test Supabase project or clearly isolated test data; never run destructive tests against production data.
3. PERFORMANCE: run Lighthouse (mobile) on home, players, a profile, hall of fame, media. Establish a baseline in docs/TESTING.md, then fix the biggest issues: oversized images, missing sizes attributes, render-blocking fonts, unnecessary client components (convert to server components where possible), heavy libraries imported on pages that do not need them (use dynamic import), layout shift. Targets: mobile Performance 90+, Accessibility 95+, Best Practices 95+, SEO 95+, LCP under 2.5s, CLS under 0.1.
4. BUNDLE: report the first-load JS per route and reduce any route above 200 kB where practical.
5. DATABASE: add indexes for observed slow queries (members by status/slug, achievements by date, media by created_at); check queries for N+1 patterns.
6. BUG BASH: run through docs/TESTING.md checklists for all phases, log failures, fix them, and re-run.
7. Add a "CI" script: typecheck, lint, test, build in one command (npm run ci).

VERIFY: npm run ci passes; Playwright suite passes; Lighthouse results recorded.
```

**Checkpoint:** `npm run ci` is green and your Lighthouse scores meet the targets or the shortfalls are documented with reasons.

---

## PHASE 16 — Deployment and production readiness

**Objectives:** live site on Vercel, production data clean.

**Before starting:** Phase 15 passed. GitHub account, Vercel account.

**Prompt**

```text
Follow all rules in .agents/rules. Plan first. Read docs/PROGRESS.md and docs/SECURITY_AUDIT.md. Do not deploy anything yourself; prepare the repository and give me exact manual steps.

TASKS
1. PRE-DEPLOY CHECKLIST in docs/DEPLOYMENT.md: environment variables to set in Vercel (names only), Supabase Auth settings (site URL, redirect URLs including the production domain and preview domains if used), email settings, storage bucket confirmation, and how to apply migrations to production.
2. PRODUCTION FLAGS: confirm USE_DEMO_DATA=false in production, the dev-only .data fallback is disabled, /styleguide returns 404, no console.log of sensitive data, source maps policy documented.
3. SEO AND SHARING: final metadata, canonical URLs using NEXT_PUBLIC_SITE_URL, sitemap.xml and robots.txt (disallow /admin and /login), Open Graph default image, favicon set, manifest.
4. LAUNCH CONTENT CHECKLIST: generate a checklist of every place placeholder or demo content still exists (search the database via the purge screen counts and the codebase for the word "placeholder" or "demo"), so I can replace it with real clan content before launch.
5. BACKUPS AND RECOVERY: document how to export the database and storage (Supabase backups on the plan in use, manual pg_dump instructions) and how to restore.
6. MONITORING: add lightweight error reporting hooks or document the options (Vercel logs, Supabase logs) without adding paid services.
7. README.md for the repository: what it is, setup, scripts, environment variables, how to add an admin, how to deploy.
8. Create docs/MAINTENANCE.md with routine tasks (weekly, monthly, per tournament), how to add new admins, how to rotate keys.

VERIFY: npm run ci passes; production build runs with npm run build && npm run start locally with production env flags.

OUTPUT: the exact numbered manual steps for me to deploy.
```

**Your manual deployment steps (the agent will repeat these in `DEPLOYMENT.md`)**

1. Push to a private GitHub repository.
2. In Vercel, import the repo. Add the five environment variables. Deploy.
3. In Supabase → Authentication → URL Configuration, set the Site URL and redirect URLs to the Vercel domain.
4. Visit the live site, log in, replace demo content, then run Demo purge once the real content is in.
5. Attach a custom domain in Vercel when you have one and update the Supabase URLs again.

**Checkpoint (launch gate):** live URL works on a phone; admin login works; application form writes to production; demo data purged; sitemap and robots correct.

---

# 17. Testing and QA Checklist (master)

**Functional**
- [ ] Every nav and footer link resolves; no dead buttons.
- [ ] Roster search, filters, URL persistence, empty state.
- [ ] Player and leader profile pages with missing optional fields.
- [ ] Hall of Fame filters, timeline, detail pages.
- [ ] Recruit form: valid, invalid, honeypot, rate limit, confirmation.
- [ ] Media: filters, lightbox, click-to-load video.
- [ ] Admin CRUD for every entity; changes appear on the public site.
- [ ] Applications workflow and convert-to-member.
- [ ] Demo purge removes only demo rows and their files.

**Security**
- [ ] Two-account RLS test passes.
- [ ] Service role key absent from client bundle.
- [ ] Editor cannot reach applications, settings, users.
- [ ] Uploads reject wrong type or size.
- [ ] CSP active, nothing blocked incorrectly.

**Quality**
- [ ] 360 px to 1536 px layouts clean.
- [ ] Keyboard-only run-through.
- [ ] Reduced motion honored.
- [ ] Lighthouse mobile targets met.
- [ ] `npm run ci` green.

# 18. Deployment Guide (summary)

See Phase 16 and `docs/DEPLOYMENT.md`. Sequence: CI green → push → Vercel env vars → deploy → Supabase auth URLs → real content → purge demo → custom domain.

# 19. Maintenance and Future Expansion Plan

**Routine:** after each tournament, add the tournament, achievements and matches; update gamer of the month on the 1st; review applications weekly; check Supabase storage usage monthly (free tier limits); rotate the service role key twice a year; run `npm audit` monthly.

**Backups:** export the database monthly and before any migration; keep copies off-platform.

**Future expansion (in rough priority):** match history pages with screenshots, rivalries, player self-service profile edits through invite links, WhatsApp/Discord announcement bridge, tournament brackets, PWA install, multi-language, merchandise. Each future feature follows the same rule: write the requirement in `docs/`, add a migration, then use a phase-style prompt that starts with "inspect first."

---

# Appendix A — Recovery Prompts

**A1. Build is broken after a change**

```text
STOP. Do not make new features. Follow all rules in .agents/rules.
1. Run npm run typecheck, npm run lint and npm run build. Paste the complete errors.
2. Run git status and git diff --stat. List files changed since the last commit.
3. Identify the root cause of each error. Do not guess.
4. Fix the smallest set of files necessary. Do not rewrite working files.
5. Re-run all three commands until clean. Report what changed and why.
```

**A2. Agent rewrote or duplicated something that worked**

```text
You changed or duplicated working functionality. Stop. Compare the current state to the last commit (git diff). For each file, tell me whether the change was required by my request. Restore every unrelated change with git checkout of those specific files, keep only the required edits, and make sure there is exactly one implementation of the feature. Then run typecheck, lint and build.
```

**A3. Feature does not behave as specified**

```text
Do not change code yet. Reproduce the problem, state the expected versus actual behavior, identify the exact file and line causing it, and show me the proposed minimal fix. Wait for my approval before editing.
```

**A4. RLS or permission problem (data not showing or showing too much)**

```text
Do not disable RLS and do not use the service role key to work around this. Show me the relevant policies from supabase/migrations, the query being run, and which role (anon, authenticated staff, admin) runs it. Explain why the result differs from expected, then propose a policy or query change. Add a test case to docs/TESTING.md.
```

**A5. Context drifted (agent forgot earlier decisions)**

```text
Re-read AGENTS.md, .agents/rules, docs/ARCHITECTURE.md, docs/DECISIONS.md and docs/PROGRESS.md. Summarize the current architecture, what is completed, what is in progress, and any deviations from the plan in under 25 lines. Wait for my confirmation before continuing.
```

**A6. Roll back to the last good state**

```text
Show git log --oneline for the last 10 commits. Do not reset anything yet. Tell me which commit corresponds to the last passing checkpoint in docs/PROGRESS.md and what would be lost if we returned to it.
```

*Practical habit:* commit after every passed checkpoint (`git commit -m "Phase N complete"`). Rolling back is only possible to something you committed.

# Appendix B — Quick reference: what to do before each prompt

1. Commit the previous phase.
2. Open `docs/PROGRESS.md` and confirm the previous checkpoint is ticked.
3. Paste the prompt in Planning mode and read the plan.
4. Approve, let it run, then run the validation list yourself.
5. Paste any problems into Recovery Prompt A1 or A3, not into a new feature prompt.
