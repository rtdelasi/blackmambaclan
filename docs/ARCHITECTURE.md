# BLACK MAMBA CLAN — System Architecture

> Summary of the system architecture specified in [BLACK_MAMBA_CLAN_BUILD_GUIDE.md](BLACK_MAMBA_CLAN_BUILD_GUIDE.md) (Sections 5, 6, 10–13). No contradictions to the specification; gaps identified during Phase 1 planning are explicitly noted with their resolutions.

---

## 1. Technology Stack

| Layer | Technology | Role |
|---|---|---|
| Framework & Runtime | **Next.js (App Router) + TypeScript (strict)** | Unified codebase for SSR/RSC public site, Server Actions, and Admin CMS. |
| Styling | **Tailwind CSS + CSS Variables** | Design-token-driven dark theme (`app/globals.css`). |
| Fonts & Media | **`next/font` + `next/image`** | Self-hosted `Barlow Condensed`, `Inter`, `JetBrains Mono`; WebP/AVIF image optimization. |
| Animation | **Motion (`framer-motion`)** | Scroll reveals, layout transitions, `prefers-reduced-motion` support. |
| Forms & Validation | **React Hook Form + Zod (`@hookform/resolvers`)** | Single shared schema validating both client UI and Server Actions. |
| Backend / DB / Auth / Storage | **Supabase** (Postgres, Auth, Storage, RLS) | Managed database, row-level security, cookie auth, and `avatars`/`media` buckets. |
| Supabase SSR Client | **`@supabase/supabase-js` + `@supabase/ssr`** | HTTP-only cookie session handling across Server Components, middleware, and actions. |
| Icons | **`lucide-react`** | Consistent lightweight icon set. |
| Hosting | **Vercel** | Zero-config Next.js deployment, preview URLs, environment variable management. |
| Testing & Formatting | **Vitest, Playwright, ESLint, Prettier** | Unit tests, E2E critical-flow tests, static checks. |

---

## 2. Folder Structure

Src-less Next.js App Router layout at the repository root:

```text
/app
  (public)/                  # Public clan site (shared Header + Footer layout)
    page.tsx                 # / Home
    about/page.tsx           # /about
    players/
      page.tsx               # /players (roster search & filters)
      compare/page.tsx       # /players/compare (Phase 12)
      [slug]/page.tsx        # /players/[slug]
    leadership/
      page.tsx               # /leadership
      [slug]/page.tsx        # /leadership/[slug]
    hall-of-fame/
      page.tsx               # /hall-of-fame
      [slug]/page.tsx        # /hall-of-fame/[slug] (achievements & tournaments)
    media/page.tsx           # /media
    news/
      page.tsx               # /news
      [slug]/page.tsx        # /news/[slug]
    leaderboard/page.tsx     # /leaderboard (placeholder Phase 4, full Phase 12)
    recruit/
      page.tsx               # /recruit
      thanks/page.tsx        # /recruit/thanks
    loading.tsx / error.tsx / not-found.tsx
  (admin)/admin/             # Middleware-protected Admin CMS
    page.tsx                 # /admin dashboard
    members/                 # /admin/members
    leaders/                 # /admin/leaders
    achievements/            # /admin/achievements
    tournaments/             # /admin/tournaments
    media/                   # /admin/media
    applications/            # /admin/applications
    news/                    # /admin/news
    site/                    # /admin/site
    users/                   # /admin/users
    audit/                   # /admin/audit
  (dev)/styleguide/page.tsx  # Phase 3 design-system showcase (404 in production)
  login/page.tsx             # /login (unlisted in public nav)
  auth/callback/route.ts     # PKCE callback if Google OAuth is enabled
  api/                       # Only where Route Handlers are strictly required
  globals.css                # Design tokens & base styles
  sitemap.ts / robots.ts     # SEO routes
/components
  ui/                        # Tokenized primitives (Button, Card, Modal, Toast, Input...)
  site/                      # Public UI (Header, Footer, Hero, PlayerCard, StatsStrip...)
  admin/                     # Admin UI (DataTable, FormShell, ImageUploader, ConfirmDialog...)
/lib
  supabase/
    client.ts                # Browser Supabase client (anon key)
    server.ts                # Server Component / Server Action client (@supabase/ssr)
    admin.ts                 # Service-role client ("server-only" guarded)
    middleware.ts            # Supabase session helper used by the Next.js 16 proxy.ts entrypoint
    types.ts                 # Generated/typed Database schema (Phase 10)
  auth.ts                    # requireStaff(), requireAdmin(), requireSuper()
  validation/                # Shared Zod schemas (application, member, media, etc.)
  queries/                   # Typed read functions with explicit column lists
  demo/                      # Phase 4–9 clearly flagged demo data (isDemo: true)
  utils/                     # cn(), slugify, ip_hash, sanitizers, formatters
/supabase
  migrations/                # 001_core.sql .. 005_grants.sql (+ Phase 13/15 additions)
  seed/                      # demo_seed.sql (is_demo = true, idempotent upsert)
/docs                        # BLACK_MAMBA_CLAN_BUILD_GUIDE.md + planning/audit/testing docs
/public/brand                # Logo master & transparent assets
/.agents/rules               # Antigravity modular rule files (00-workflow .. 30-design)
AGENTS.md                    # Root agent instructions
```

---

## 3. Data Flow & How Public Pages and Admin Share the Database

Public pages and the Admin CMS operate against **one shared PostgreSQL database and two Storage buckets (`avatars`, `media`)**, separated by Row Level Security (RLS), explicit column projection, and Next.js cache revalidation.

```text
Browser
  │
  ├── Public RSC Pages (/players, /leadership, /hall-of-fame, /media, /news, /leaderboard)
  │     └── lib/queries/* (USE_DEMO_DATA=true: lib/demo/*; otherwise Supabase server client, anon key)
  │           ├── RLS enforces read of published/active rows only
  │           ├── Views: clan_stats (merged with site_settings overrides) & member_leaderboard
  │           └── Explicit column lists omit full_name; the member mapper only returns efootball_id when show_game_id = true
  │
  ├── Public Copy & Site Metrics
  │     └── lib/queries/settings.ts -> site_settings + clan_stats view
  │           ├── Typed JSON getters for site, about, recruitment, social links, and stat overrides
  │           └── Safe defaults for missing settings; demo copy is selected only by USE_DEMO_DATA=true
  │
  ├── Recruitment Submission (/recruit)
  │     └── Server Action: submitApplication()
  │           ├── Zod validation (shared schema) + honeypot check
  │           ├── IP-hash rate limit check (max 3/hr via admin.ts or SECURITY DEFINER RPC)
  │           ├── Phase 8 dev fallback: .data/ JSON (disabled when NODE_ENV === 'production')
  │           └── Phase 10+: Insert into `applications` (status='new', RLS public insert)
  │
  └── Admin CMS (/admin/** — protected by proxy.ts + lib/auth.ts)
        └── Server Actions
              ├── requireStaff() / requireAdmin() / requireSuper()
              ├── Zod validation
              ├── Write via user-session Supabase client (RLS enforces role a second time)
              ├── Service-role client (lib/supabase/admin.ts) ONLY for:
              │     inviting admin users, purging is_demo=true data, storage cleanup,
              │     and server-side rate-limit lookups
              ├── Insert row into `audit_log`
              └── revalidatePath() / revalidateTag() -> refreshes public RSC cache immediately
```

### Key Shared-Database Safeguards

1. **Single Typed Query Layer (`lib/queries/*`):** Public query signatures stay stable while `USE_DEMO_DATA=true` selects the local fixtures; otherwise queries use the typed anon server client and explicit database projections. Demo mode is rejected in production and defaults to off.
2. **Column-Level Privacy:** `members_public_read` allows `SELECT` on active member rows. Public queries never select `full_name`; the row mapper gates `efootball_id` on `show_game_id` and returns `null` otherwise.
3. **Computed Stats & Overrides:** `clan_stats` and `member_leaderboard` views compute live totals from `members`, `achievements`, `tournaments`, and `matches`. Typed `site_settings` JSON overrides are merged over view statistics in `lib/queries/settings.ts`.
4. **Demo Isolation:** `supabase/seed/demo_seed.sql` and `npm run seed:demo` seed fictional public records as `is_demo = true`. Settings JSON carries an `isDemo` marker because `site_settings` has no such database column. Seed writes are upserts, safe to repeat.
5. **Cache Tags and Mutation Revalidation:** Cached query modules share these exact tags: `members`, `leaders`, `achievements`, `tournaments`, `media`, `announcements`, `site-settings`, and `clan-stats` (`lib/queries/cacheTags.ts`). Phase 11 mutations must call `revalidateTag(tag, "max")` for the entity and related entities, then `revalidatePath` for affected routes so visible pages refresh immediately:

   | Changed data | Cache tags | Public paths to revalidate |
   |---|---|---|
   | Members | `members`, plus `achievements` when member links change | `/`, `/players`, `/players/[slug]`, `/leadership/[slug]`, `/hall-of-fame`, `/hall-of-fame/[slug]`, `/media`, `/leaderboard` |
   | Leaders | `leaders` | `/`, `/leadership`, `/leadership/[slug]`, `/about` |
   | Achievements / tournaments | `achievements`, `tournaments`, and `members` when linked members change | `/`, `/players/[slug]`, `/hall-of-fame`, `/hall-of-fame/[slug]`, `/media` |
   | Media | `media` (and related `members` / `tournaments` when those links change) | `/`, `/media` |
   | Announcements | `announcements` | `/`, `/news`, `/news/[slug]` |
   | Site settings / stats | `site-settings`, and `clan-stats` for stat changes | `/`, `/about`, `/recruit` |

   Query functions own tag assignment; Server Actions should use the exported values from `lib/queries/cacheTags.ts` rather than hard-coding tag strings. A mutation that changes relationships should invalidate both sides.

---

## 4. Authentication & Authorization Flow

```text
1. Unauthenticated request to /admin/**
   └── proxy.ts refreshes Supabase session through lib/supabase/middleware.ts
       └── No valid session -> redirect to /login

2. Admin login at /login (unlisted in public navigation)
   ├── Email + password sign-in (or optional Google OAuth PKCE via /auth/callback)
   ├── Rate-limited (Phase 13: max 5 failed attempts per IP hash per 15 min)
   ├── Generic error message on failure (never reveals if email exists)
   └── Verify user has a row in `admin_profiles`
         ├── Missing row -> immediate sign-out + "not authorized" message
         └── Valid row -> HTTP-only session cookie set, redirect to /admin

3. Every Admin Server Action / Route Handler
   ├── Re-validates session & role via requireStaff() / requireAdmin() / requireSuper()
   ├── Performs DB operation using the authenticated user's Supabase client
   └── Postgres RLS (`is_staff()`, `is_admin()`, `is_super()`) enforces permissions independently
```

### Role Matrix

| Role (`admin_profiles.role`) | Public Read | Content (Members, Leaders, Achievements, Tournaments, Matches, Media, News) | Applications & Audit Log & Site Settings | Admin Users & Demo Purge |
|---|---|---|---|---|
| **Visitor (anon)** | Published/active only | Read published; submit application (`new` only) | — | — |
| **Editor** (`is_staff()`) | All | Create / edit (Note: `002_rls.sql` deletion restriction to `is_admin()` flagged for alignment) | — | — |
| **Admin** (`is_admin()`) | All | Full CRUD | Read/review applications, read `audit_log`, edit `site_settings` | — |
| **Super Admin** (`is_super()`) | All | Full CRUD | Full (including delete applications) | Manage `admin_profiles`, invite users, purge `is_demo` data |

---

## 5. Known Specification Gaps & Architectural Resolutions

1. **Canonical Guide Path:** Prompts refer to `docs/BUILD_GUIDE.md`; the actual file in the workspace is [BLACK_MAMBA_CLAN_BUILD_GUIDE.md](BLACK_MAMBA_CLAN_BUILD_GUIDE.md). Kept intact without renaming.
2. **Application & Login Rate Limiting vs. RLS:** Because `anon` cannot `SELECT` from `applications`, `submitApplication` must check the per-`ip_hash` hourly limit through `lib/supabase/admin.ts` (server-only) or a `SECURITY DEFINER` Postgres function. Phase 13 will also add a dedicated table or Supabase config for login attempt rate limiting.
3. **Editor Delete Scope (`002_rls.sql` vs. Section 6 / Phase 11):** `002_rls.sql` grants `is_staff()` `for all` (which includes `DELETE`) on content tables, while Section 6 and Phase 11 reserve destructive deletes for `admin`/`super_admin`. Phase 2 will preserve the guide's SQL verbatim as instructed, and log a migration proposal to split `insert`/`update` (`is_staff()`) from `delete` (`is_admin()`).
4. **Google OAuth + No Public Sign-Up:** If Google OAuth is enabled, `/auth/callback` handles PKCE exchange and immediately rejects/signs out any authenticated user lacking an `admin_profiles` row.
5. **Slug Collision on `/hall-of-fame/[slug]`:** Because both achievements and tournaments route under `/hall-of-fame/[slug]`, lookup queries and admin slug validation must check uniqueness across both tables (or prioritize deterministically).
6. **Admin UI Utilities Deferred to Phase 11:** Markdown sanitization (Section 13 / Phase 11f) and 4:5 avatar cropping (Phase 11a) have no package in Phase 2's dependency list; lightweight native/canvas implementations or justified packages will be recorded in [DECISIONS.md](DECISIONS.md) before installation.
