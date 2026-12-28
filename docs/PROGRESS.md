# BLACK MAMBA CLAN — Project Progress

> Master tracker across all 16 build phases. Updated after every completed task.

---

## Completed

- **Phase 1 (Planning & Architecture):**
  - Inspected workspace (`docs/BLACK_MAMBA_CLAN_BUILD_GUIDE.md`, `public/brand/mainlogo.png`, `public/brand/bmclogo_transparent.png`).
  - Reviewed full specification (Sections 1–19 + Appendices) and documented specification gaps/contradictions.
  - Sampled pixel colors from both logo files (`#000000`–`#080808`, `#202020`–`#E0E0E0`, `#FFFFFF`, 100% pure monochrome `R=G=B`).
  - Created `docs/DESIGN_BRIEF.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/PROGRESS.md`, and `docs/TESTING.md`.

- **Phase 2 (Project Setup & Tooling):**
  - Scaffolded Next.js `16.5.0` (App Router, TypeScript strict, Tailwind CSS v4, ESLint, src-less `/app`).
  - Installed approved dependencies plus `server-only` (documented in `docs/DECISIONS.md`) and dev tools (`vitest`, `@playwright/test`, `prettier`, `@types/node@^24`).
  - Created architecture directories (`components/*`, `lib/*`, `supabase/*`), `.agents/rules/` (`00-workflow.md`–`30-design.md`), and `AGENTS.md`.
  - Created `lib/supabase/{client,server,admin,middleware}.ts`, root `proxy.ts` (Next.js 16 middleware entrypoint), and `.env.example`.
  - Added verbatim SQL migrations `supabase/migrations/001_core.sql`–`004_views.sql`, plus `supabase/migrations/005_grants.sql` for least-privilege `anon`/`authenticated` table and view grants.
  - Added `typecheck`, `test`, `format` scripts and minimal `app/page.tsx` with server-side Supabase connection check.

- **Phase 3 (Design System & Global Styling):**
  - Locked pure monochrome brand tokens in `app/globals.css` and `docs/DESIGN_BRIEF.md` (WCAG 2.2 AA verified `>= 5.29:1` across all surfaces).
  - Generated `public/brand/logo-header.png` (`128×128`), `public/brand/og-image.png` (`1200×630`), `app/icon.png`, `app/apple-icon.png`, and `app/favicon.ico`; wired `Barlow Condensed`, `Inter`, `JetBrains Mono`, icons, and OG metadata in `app/layout.tsx`.
  - Built `lib/utils/{cn,useReducedMotion}.ts` and full tokenized UI primitive set in `components/ui/*` (`Button`, `Card`, `Badge`, `Tag`, `FormField`/`Label`/`Input`/`Textarea`/`Select`/`Checkbox`, `Modal`, `Toast`, `Skeleton`, `SectionHeader`, `StatTile`, `Avatar`, `EmptyState`, `ErrorState`, `Container`, `Section`, `Reveal`, `AmbientBackground`).
  - Built `app/(dev)/styleguide/page.tsx` with `NODE_ENV === "production"` 404 guard (verified HTTP 404 in `npm run start`, plus `360px`/`768px`/`1280px` Playwright checks).

- **Phase 4 (Navigation, Layout & Homepage):**
  - Created `lib/demo/*` (`12` members, `5` leaders, `6` achievements, `4` tournaments, `6` media items, `4` announcements, `site_settings`, `clan_stats`, all `isDemo: true`) and typed query functions in `lib/queries/*` + `lib/utils/format.ts`.
  - Built `app/(public)/layout.tsx`, sticky `Header` (scroll opacity, active states, keyboard-accessible mobile slide-over drawer with focus trap + body scroll lock), `Footer` (columns, social links, subtle `/admin` link), and `PageHeader`.
  - Built complete homepage (`app/(public)/page.tsx`) with `Hero`, `StatsStrip` (single count-up on view), `AboutTeaser`, `FeaturedPlayers` carousel (keyboard + swipe + reusable `PlayerCard`), `LeadershipStrip`, `HallOfFamePreview`, `NewsPreview`, `MediaPreview`, and `RecruitBanner`.
  - Added placeholder pages for all remaining sitemap routes (`PlaceholderPage`), `loading.tsx`, `error.tsx`, `not-found.tsx`, `sitemap.ts`, and `robots.ts`.

- **Phase 5 (Gamers Portfolio & Individual Profiles):**
  - Added explicit-column demo-backed member queries with username search, role, playstyle, status, featured-only, sorting, pagination, slug lookup, featured members, and adjacent members. Hidden eFootball IDs are filtered unless the member permits display; `full_name` is not selected.
  - Built the URL-synced `/players` roster with debounced search, filters, count, 12-per-page navigation, responsive cards, skeleton, and clearable empty state. Reused the existing `PlayerCard`.
  - Built `/players/[slug]` profiles with per-player metadata/Open Graph, stats, bio, achievements/trophies, safe social links, formation pitch, and previous/next navigation. Unknown slugs return HTTP 404 through the Next.js 16 Proxy check.
  - Verified filter sharing/reload/back-forward, empty-state clearing, invalid-slug HTTP 404, keyboard traversal, and `360px` overflow behavior in the production browser. Replaced an SVG `<title>` with an explicit accessible label to resolve profile hydration errors.
  - `npm run typecheck`, `npm run lint`, and `npm run build` pass.

- **Phase 6 (Leadership Portfolio):**
  - Extended the ordered active-leader query with static slugs and previous/next navigation; added linked-member lookup to associate leaders with player achievements.
  - Replaced the leadership placeholders with a ranked spotlight, responsive team grid, and SVG hierarchy generated from leader records. Shared the leader card with the homepage strip, which already loads data through `getLeaders()`.
  - Built leader profiles with metadata/Open Graph, monogram fallback, biography, responsibilities, gaming experience, linked achievements, optional player-profile link, statement, and adjacent navigation. Unknown leader slugs return HTTP 404.
  - Temporarily set ShadowNkosi's optional `experience` to `null`; confirmed its section disappeared while the remaining profile content stayed intact, then restored the original demo value. Verified production 360px overflow, keyboard traversal, home strip ordering, and unknown-slug 404.
  - `npm run typecheck`, `npm run lint`, and `npm run build` pass.

- **Phase 7 (Achievements, Hall of Fame & About):**
  - Extended achievement queries with linked public member projections, category/year/featured filters, tournament slug helpers, and a chronological milestone timeline.
  - Replaced Hall of Fame placeholders with a trophy counter, Champion Spotlight, URL-query Trophy Cabinet filters, milestones timeline, and linked champions. Added achievement and tournament detail views with related honors/media, member profiles, per-entry metadata/Open Graph, static params, and unknown-slug HTTP 404 handling.
  - Built the About page from clearly marked, JSON-shaped placeholder content in `lib/demo/about.ts`; reused the shared responsive `Timeline` and data-driven `LeadershipHierarchy`. Timeline reveals use the existing reduced-motion-aware `Reveal`.
  - No tournament or announcement rivalry tags exist in the current schema/demo records, so Featured Rivalries is intentionally omitted rather than rendered empty.
  - Verified category/year filtering, an empty combined result, URL restoration in a new tab, all six achievement detail routes, a tournament detail route, linked member profiles, Open Graph metadata, invalid-slug HTTP 404, keyboard traversal, and 360px layout. The history timeline alternates at desktop width and has no mobile overflow.
  - `npm run typecheck`, `npm run lint`, and `npm run build` pass. The production build ran in an isolated copy to avoid disturbing the already-running development server.

- **Phase 8 (Recruitment System):**
  - Added a shared Zod application schema aligned with the existing `applications` constraints, inferred form types, and boundary/enum/consent tests. Recruitment requirements and expectations live in clearly marked placeholder demo content.
  - Built the three-step `/recruit` form with per-step validation, review/edit, inline errors, accessible labels and counters, and a server action that revalidates, sanitizes control characters, hashes the request IP with `IP_HASH_SALT`, rejects honeypot submissions without storing them, and limits each hash to three submissions per hour.
  - Added service-role Supabase storage when configured, plus a serialized `.data/applications.json` fallback for local development only (disabled in production). Added the cookie-guarded `/recruit/thanks` route and documented the required salt in `.env.example`.
  - Browser-tested valid fallback submissions and persistence, honeypot non-persistence, thanks-page refresh and direct-visit redirect, and acceptance of three submissions followed by a friendly fourth-attempt rejection. A Supabase-configured submission returned the generic storage failure in this environment, so the Supabase storage path still needs verification with a working project configuration.
  - The applications table has no consent column: the form requires consent before submission, but that value is not independently persisted pending a schema decision in Phase 10.
  - Verified the form at 360px with no horizontal overflow and tested keyboard navigation through form steps/review. Full keyboard-only completion remains to be verified. Focused schema tests passed (16 tests); final `npm run typecheck`, `npm run lint`, and `npm test` pass. `npm run build` passed in the isolated verification workspace; it was not rerun in the repository because its existing development server was left undisturbed.

- **Phase 9 (Media & Highlights):**
  - Added explicit public media projections and query filters/pagination, plus a reusable YouTube/TikTok host validator and privacy-friendly embed URL helper.
  - Replaced the `/media` placeholder with URL-driven type/tournament filters, a responsive CSS-columns gallery with fixed-ratio lazy thumbnails, load-more API handling, empty/error states, and metadata. Homepage highlights link to the selected media item.
  - Added a shared-Modal lightbox with image arrow-key and touch-swipe navigation, Escape close/focus restoration, linked tournament/player details, and video embeds that load only after explicit user action.
  - Production-browser checks verified video/tournament filters, combined empty state and clear action, filter restoration after reload, homepage deep link, arrow/swipe navigation, Escape/focus return, and no iframe or video resource request before clicking “Load video.” After activation, the privacy-enhanced YouTube embed used `autoplay=0`.
  - At 360px, `scrollWidth` matched `clientWidth` and the gallery used one column. Under throttled 3G network conditions, measured CLS was 0 while two lazy thumbnails remained unloaded; their reserved frames retained their dimensions. The current six demo records fit within the 12-item first page, so the Load more control was not exposed in the browser; pagination is covered by query tests.
  - `npm run typecheck`, `npm run lint`, and `npm test` pass. The production Turbopack build passed in an isolated workspace; source is unchanged since that build.

- **Phase 10 (Database Integration & Authentication — implementation in progress):**
  - Added hand-written `Database` types for the migration schema and typed browser, session, and service-role clients. Public query modules now dispatch centrally between explicit-column Supabase reads and demo fixtures (`USE_DEMO_DATA=true`, default false, rejected in production).
  - Added camelCase row mappers, public-member privacy gating, cache tags, typed site/about/recruitment settings getters, JSON safe defaults, and the settings-backed `/about` and `/recruit` pages.
  - Added idempotent demo seed SQL and `npm run seed:demo`, which maps the existing demo fixtures through the service-role client. `npm run seed:demo -- --dry-run` loads all fixture sources successfully (12 members, 5 leaders, 4 tournaments, 6 achievements, 6 media items, 4 announcements).
  - Added `/login`, generic email/password errors, optional environment-gated Google OAuth callback, session refresh and `/admin` redirect in `proxy.ts`, role helpers, missing-profile sign-out, and an authenticated admin placeholder with sign-out.
  - Fixed the Next.js 16 blocking-prerender warning on `/login` by passing the `searchParams` promise into a child under `Suspense` and adding a tokenized skeleton fallback.
  - Fixed `/admin` prerendering of Supabase's request-time auth clock by awaiting `io()` before staff verification inside a Suspense boundary; its fallback exposes no staff data.
  - `npm run typecheck`, `npm run lint`, and `npm test` pass (27 tests). `next build` compiled successfully but could not complete against an empty local mock because Next.js Cache Components requires non-empty `generateStaticParams`; the live seed/auth checks remain unverified. No database writes were made from this session.

- **Phase 12 (Animation enhancement slice):**
  - Added a low-opacity, token-colored snake canvas behind the homepage hero and `/about` only. It follows a sine-driven body path, tapers to a small head, and gently follows pointer/touch movement.
  - The canvas uses DPR capped at 2, a 24fps render cap, reduced-motion static rendering, visibility and intersection pause/resume, debounced resize, and effect cleanup. No dependencies or design-token changes.
  - Production browser checks passed at 360px, 768px, and 1280px; reduced motion freezes one frame, the hero animation pauses off-screen, and admin pages have no canvas. No horizontal overflow observed.
  - Mobile Lighthouse 13.8 paired run (provided mobile network profile, 1x CPU): performance/accessibility/best-practices/SEO stayed 100/100/100/100 before and after. FCP changed 627ms→773ms; LCP 1,210ms→773ms; TBT 82ms→0ms; CLS remained 0. Default simulated-mobile runs varied substantially between repeats, so the fixed-profile paired run is recorded here.
  - Design tokens remain unchanged. Brightest snake pixels yielded estimated silver-text contrast of 11.1:1 on the hero and 11.6:1 on About, versus 12.4:1 over the plain background; both remain comfortably above WCAG AA.

## In progress

- **Phase 4 Checkpoint:** Click every link on the homepage and footer on a real phone and confirm the stats strip animates once (not on every scroll).
- **Phase 10 Checkpoint:** Apply the demo seed to the configured Supabase project, verify public query shapes and rendering with `USE_DEMO_DATA=false`, test the local demo switch, then verify staff login/rejection/logout against the project.

## Known issues

- `docs/BLACK_MAMBA_CLAN_BUILD_GUIDE.md` is named `BLACK_MAMBA_CLAN_BUILD_GUIDE.md` rather than `docs/BUILD_GUIDE.md` referenced in phase prompts.
- `public/brand/bmclogo_transparent.png` has a minor white clipping artifact on the left flank where the left gamepad icon was partially erased; `mainlogo.png` is intact and should be used as the clean source in Phase 3.
- `002_rls.sql` grants `is_staff()` (`editor`) `for all` (including `DELETE`) on content tables, whereas Section 6/Phase 11 restrict deletion to `admin`/`super_admin` (preserved verbatim in Phase 2; fix proposed in Phase 2 report / Phase 13).
- `001_core.sql` does not enforce single `is_gamer_of_month = true` at the DB level (no partial unique index yet).
- `next.config.ts` sets `experimental.turbopackPluginRuntimeStrategy: "forceWorkerThreads"` so Turbopack CSS/PostCSS loaders succeed on this Windows Node `v24.22.1` environment without child-process loopback `EACCES` errors.
- Application rate-limit checks (`ip_hash`), login rate limiting (Phase 13), markdown sanitization (Phase 11f), and 4:5 avatar cropping (Phase 11a) require explicit implementation/decisions in their respective phases.

## Demo data to remove before launch

<!-- DEMO DATA: REMOVE BEFORE LAUNCH -->
- **Demo modules (`lib/demo/*` — all `isDemo: true`):**
  - `lib/demo/members.ts` (12 fictional members)
  - `lib/demo/leaders.ts` (5 fictional leaders)
  - `lib/demo/achievements.ts` (4 tournaments, 6 achievements)
  - `lib/demo/media.ts` (6 media items)
  - `lib/demo/news.ts` (4 announcements)
  - `lib/demo/about.ts` (clearly marked placeholder About-page content)
  - `lib/demo/site.ts` (`STRIKE FIRST. STRIKE CLEAN.` placeholder slogan, intro/about copy, social links, clan stats)
- **Placeholder routes (`PlaceholderPage` — replace in Phases 7–12):**
  - `/news`, `/news/[slug]`, `/leaderboard`, `/login`, `/admin`
<!-- /DEMO DATA -->

---

## Phase Checklist (All 16 Phases)

### Phase 1 — Project planning, architecture, requirements
- [x] Inspect project folder and report existing files
- [x] Read `docs/BLACK_MAMBA_CLAN_BUILD_GUIDE.md` fully and document contradictions/gaps
- [x] Study `public/brand/` logos and create `docs/DESIGN_BRIEF.md` with measured colors
- [x] Create `docs/ARCHITECTURE.md`
- [x] Create `docs/DECISIONS.md`
- [x] Create `docs/PROGRESS.md` (with all 16 phases)
- [x] Create `docs/TESTING.md` (manual test template)
- [ ] **Checkpoint:** User reviews `docs/DESIGN_BRIEF.md` and confirms open questions

### Phase 2 — Project setup and technology configuration
- [x] Scaffold Next.js (App Router, TypeScript strict, Tailwind, ESLint, src-less `/app`) preserving `docs/` and `public/brand/`
- [x] Install approved dependencies (`@supabase/supabase-js`, `@supabase/ssr`, `zod`, `react-hook-form`, `@hookform/resolvers`, `motion`, `lucide-react`, `clsx`, `tailwind-merge`, plus `server-only` justified in `docs/DECISIONS.md` and dev tools `vitest`, `@playwright/test`, `prettier`)
- [x] Create project directory structure (`components/*`, `lib/*`, `supabase/*`)
- [x] Install `.agents/rules/` (`00-workflow.md`, `10-quality.md`, `20-data.md`, `30-design.md`) and `AGENTS.md`
- [x] Create Supabase helpers (`lib/supabase/client.ts`, `server.ts`, `admin.ts`, `middleware.ts`, root `proxy.ts`) and `.env.example`
- [x] Add SQL migrations (`001_core.sql` to `004_views.sql` verbatim, plus `005_grants.sql` for missing `anon`/`authenticated` `GRANT` permissions) and report any real bugs
- [x] Add `typecheck`, `test`, and `format` npm scripts
- [x] Build minimal `app/page.tsx` with server-side Supabase connection check ("DB connected")
- [x] Initialize git repository, `.gitignore`, and initial commit
- [x] **Checkpoint:** Apply SQL migrations in Supabase, configure `.env.local`, create initial `super_admin`, verify `npm run build` and DB check

### Phase 3 — Design system and global styling
- [x] Confirm/adjust color tokens from `public/brand/` logo and update `Final tokens` in `docs/DESIGN_BRIEF.md`
- [x] Generate optimized logo variants (header, favicon, `1200×630` OG image) and wire metadata
- [x] Define CSS variables in `app/globals.css` and map into Tailwind (dark theme only)
- [x] Configure `next/font` (`Barlow Condensed`, `Inter`, `JetBrains Mono`) and `clamp()` type scale
- [x] Build tokenized primitives in `components/ui/` (Button, Card, Badge, Tag, Form inputs, Modal, Toast, Skeleton, SectionHeader, StatTile, Avatar, EmptyState, ErrorState, Container, Section)
- [x] Build `cn()`, `Reveal`, and `useReducedMotion` utilities
- [x] Add reusable lightweight global background treatment
- [x] Build `app/(dev)/styleguide/page.tsx` (returns 404 in production) and verify AA contrast (`4.5:1+`)
- [ ] **Checkpoint:** Verify `/styleguide` at `360px`, `768px`, `1280px`, keyboard focus rings, modal ESC, and zero horizontal overflow

### Phase 4 — Navigation, layout, and homepage
- [x] Create clearly flagged demo data in `lib/demo/*` (`isDemo: true`) and typed async stubs in `lib/queries/*`
- [x] Build `app/(public)/layout.tsx` (sticky header, active states, mobile slide-over menu with focus trap, footer with unlisted Admin link)
- [x] Build homepage sections (Hero with logo glow & CTAs, Animated stats strip, About teaser, Featured players carousel, Leadership strip, Hall of Fame teaser, Latest news, Media highlights, Recruitment banner)
- [x] Create minimal placeholder routes for unbuilt sitemap pages (non-404 in production, tracked here)
- [x] Add SEO metadata, Open Graph, `sitemap.ts`, `robots.ts`
- [x] Add `loading.tsx`, `error.tsx`, and `not-found.tsx` boundaries
- [x] Verify `next/image` sizing, priority on hero logo only (Lighthouse mobile baseline pending manual/Phase 15 run)
- [ ] **Checkpoint:** Test all homepage/footer links on mobile and confirm stats animate once

### Phase 5 — Gamers portfolio and individual profiles
- [x] Implement `lib/queries/members.ts` (`getMembers`, `getMemberBySlug`, `getFeaturedMembers`, `getAdjacentMembers`) with explicit column lists
- [x] Build `/players` with sticky URL-synced filters (search, role, playstyle, status, sort), `1/2/3/4` grid, pagination/load more (12/page), skeleton, empty state
- [x] Build/extend single `PlayerCard` (`4:5` avatar + monogram fallback, badges, hover/focus formation reveal)
- [x] Build `/players/[slug]` (hero, stat tiles, bio, achievements, trophies, social links, prev/next, metadata/OG, 404 handling)
- [x] Build SVG `FormationPitch` component
- [x] Connect homepage Featured Players carousel to `getFeaturedMembers()`
- [x] **Checkpoint:** Verify URL filter sharing, invalid slug 404, keyboard navigation, and `360px` layout

### Phase 6 — Leadership portfolio
- [x] Implement `lib/queries/leaders.ts` (`getLeaders`, `getLeaderBySlug`)
- [x] Build `/leadership` with top-leader spotlight, leader grid, and SVG hierarchy diagram from live data
- [x] Build `/leadership/[slug]` (bio, responsibilities, experience, achievements, pull-quote statement, linked player profile, prev/next, 404/OG)
- [x] Connect homepage `LeadershipStrip` to `getLeaders()`
- [x] **Checkpoint:** Verify graceful degradation when optional fields are omitted

### Phase 7 — Achievements and Hall of Fame
- [x] Implement `lib/queries/achievements.ts` (achievements, tournaments, linked members, timeline)
- [x] Build `/hall-of-fame` (trophy counter, Champion Spotlight, filterable Trophy Cabinet, shared `Timeline`, optional Featured Rivalries, Champions list)
- [x] Build `/hall-of-fame/[slug]` detail view with linked members and related media
- [x] Build `/about` using `lib/demo/about.ts` and shared hierarchy/timeline components
- [x] Add metadata, Open Graph, and empty states
- [x] **Checkpoint:** Verify every trophy opens a working detail page and timeline reads cleanly at `360px`

### Phase 8 — Recruitment system
- [x] Create shared Zod schema in `lib/validation/application.ts` matching `applications` table constraints
- [x] Build `/recruit` with requirements/expectations (`lib/demo/recruitment.ts`), eligibility checklist, and 3-step form (React Hook Form + `zodResolver` + review screen)
- [x] Build `submitApplication` Server Action (Zod re-validation, honeypot, `ip_hash` rate limit 3/hr, control-char stripping, dev-only `.data/` fallback disabled in production)
- [x] Build `/recruit/thanks` with direct-visit redirect guard
- [x] Verify accessibility labels/errors, autocomplete, numeric input mode, and mobile layout
- [x] **Checkpoint:** Test valid submission, validation errors, honeypot, and 4th-attempt rate limit
- [ ] Complete the full application using keyboard only

### Phase 9 — Media and highlights
- [x] Implement `lib/queries/media.ts` (`getMedia`, `getFeaturedMedia`) and `lib/validation/media.ts` (allowed YouTube/TikTok hosts)
- [x] Build `/media` with filter chips, masonry-style responsive grid, fixed-ratio lazy thumbnails, and load more
- [x] Build image lightbox inside shared `Modal` (keyboard arrows, swipe, ESC, focus return)
- [x] Build privacy-friendly click-to-load video modal (no iframe loaded until clicked)
- [x] Update homepage media highlights
- [x] **Checkpoint:** Verify lightbox keyboard/swipe and Network tab confirms zero preloaded video iframes

- [x] Generate or write `lib/supabase/types.ts` from SQL migrations
- [x] Reimplement `lib/queries/*` against Supabase with identical signatures, explicit columns, camelCase mappers, and `USE_DEMO_DATA` flag
- [x] Create idempotent `supabase/seed/demo_seed.sql` (`is_demo = true`) and `npm run seed:demo`
- [x] Move slogan, about copy, recruitment requirements, social links, and stats overrides into `site_settings` (`lib/queries/settings.ts`)
- [x] Build `/login` (email/password + optional Google PKCE), `signIn`/`signOut` actions, `proxy.ts` `/admin/**` guard, `lib/auth.ts` (`requireStaff`, `requireAdmin`, `requireSuper`), and non-staff auto sign-out
- [x] Build placeholder `/admin` dashboard showing admin name, role, and sign-out
- [x] Document `revalidatePath`/`revalidateTag` strategy in `docs/ARCHITECTURE.md`
- [ ] **Checkpoint:** Verify live DB rendering, `USE_DEMO_DATA` toggle, `/admin` protection, and auth rejection for non-staff users

### Phase 11 — Admin dashboard and content management
- [x] Build Admin shared foundation (responsive sidebar + mobile bottom tab bar, role-aware nav, `DataTable`, `FormShell`, `ConfirmDialog`, `ImageUploader` with 4:5 crop & cleanup, `SlugField`, `StatusBadge`, audit logging, revalidation) and Dashboard Home (`/admin`); split `AdminSidebarNav`/`AdminMobileNav` at `lg` (`1024px`) with 5-item mobile bar + More menu and surfaced dashboard query errors instead of masking them as `0`.
- [x] **11a** Members CRUD, deactivate/reactivate, featured/verified/gamer-of-month toggles, reorder, avatar upload, achievement links
- [x] **11b** Leaders CRUD, up/down reorder, responsibilities list, member link
- [x] **11c** Achievements and tournaments CRUD, member multi-select, cover upload, publish/featured toggles
- [x] **11d** Media CRUD (multi-image upload, validated video links, tags, publish toggle, storage cleanup)
- [x] **11e** Applications review (`admin`/`super` only): filters, status workflow, private notes, one-click Convert to Member, WhatsApp reply templates
- [x] **11f** Announcements CRUD: sanitized markdown preview, pin, scheduled `publish_at`, draft/publish
- [x] **11g** Site settings editor (`admin`/`super` only): slogan, clan info, about copy, requirements, socials, stats overrides
- [x] **11h** Users management (`super_admin` only): invite admin, change role, remove (last super-admin guard)
- [x] **11i** Audit log viewer (`admin`/`super`) and Demo data purge (`super_admin` only, `"PURGE DEMO"` confirmation + storage cleanup)
- [ ] **Checkpoint:** Create/edit/deactivate member from phone, verify immediate public update, confirm editor cannot access `/admin/applications`

### Phase 12 — Advanced features and animations
- [ ] Build `/leaderboard` from `member_leaderboard` (sortable, top 3 podium, mobile card layout, empty state)
- [ ] Build admin Match Entry CRUD + player profile last-5 results and W/D/L form strip
- [ ] Build Gamer of the Month homepage spotlight
- [ ] Build `/players/compare?a=slug&b=slug` side-by-side stat & formation view
- [ ] Display `is_verified` badge consistently with explanatory tooltip
- [ ] Polish animations (scroll reveal, staggered cards, single count-up, page fade `<300ms`, hover lift, nav underline, shimmer) honoring `prefers-reduced-motion`
- [ ] **Checkpoint:** Enter 3 matches in admin and confirm leaderboard, form strip, and homepage stats update

### Phase 13 — Security, validation, and error handling
- [ ] Run RLS audit against `pg_tables`/`pg_policies` and verify no unintended public/editor access
- [ ] Execute and document two-account RLS isolation test (visitor & editor vs. restricted tables)
- [ ] Audit codebase & client bundle for `SUPABASE_SERVICE_ROLE_KEY` and `"server-only"` isolation
- [ ] Audit server-side Zod validation, URL protocols, slug regex, and markdown sanitization
- [ ] Verify upload MIME/size limits, randomized filenames, and SVG blocking
- [ ] Verify application rate limit and add login rate limiting (5 failed attempts / IP hash / 15 min)
- [ ] Configure security headers in `next.config` (CSP, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Content-Type-Options`)
- [ ] Verify error boundaries and sanitized server error responses
- [ ] Run `npm audit` and resolve high/critical issues
- [ ] Write `docs/SECURITY_AUDIT.md`
- [ ] **Checkpoint:** All two-account forbidden actions fail in `docs/SECURITY_AUDIT.md` and CSP breaks no assets

### Phase 14 — Responsive optimization and accessibility
- [ ] Responsive pass across all public and admin routes (`360px`, `390px`, `768px`, `1024px`, `1280px`, `1536px` + mobile landscape)
- [ ] Accessibility pass (landmarks, heading hierarchy, focus styles, skip link, alt text, form labels/errors, `aria-live`, modal focus traps, keyboard navigation)
- [ ] Contrast audit (WCAG 2.2 AA: `4.5:1` text, `3:1` large text/UI)
- [ ] Motion audit (`prefers-reduced-motion`) and touch audit (no hover-only info)
- [ ] Document route-by-route pass/fail table and fixes in `docs/TESTING.md`
- [ ] **Checkpoint:** Full keyboard-only and real-phone walkthrough without traps or overflow

### Phase 15 — Testing, debugging, performance optimization
- [ ] Write Vitest unit tests (Zod schemas, slug generator, `ip_hash`, leaderboard math, query mappers)
- [ ] Write Playwright E2E tests (home, roster filters, profile, recruit valid/invalid, login, admin member flow, editor role block)
- [ ] Run Lighthouse mobile audits (Home, Players, Profile, Hall of Fame, Media) and meet targets (Perf 90+, A11y 95+, BP 95+, SEO 95+, LCP < 2.5s, CLS < 0.1)
- [ ] Audit per-route first-load JS bundle (`<= 200 kB` where practical)
- [ ] Add database indexes for observed slow queries and eliminate N+1 patterns
- [ ] Complete bug bash across all `docs/TESTING.md` checklists and add `npm run ci` script
- [ ] **Checkpoint:** `npm run ci` and Playwright suite green; Lighthouse targets met

### Phase 16 — Deployment and production readiness
- [ ] Create `docs/DEPLOYMENT.md` (Vercel env vars, Supabase Auth URLs, email, storage, migrations)
- [ ] Verify production flags (`USE_DEMO_DATA=false`, `.data` fallback disabled, `/styleguide` 404, no sensitive logs)
- [ ] Finalize canonical URLs, `sitemap.xml`, `robots.txt` (disallow `/admin`, `/login`), OG image, favicon, manifest
- [ ] Generate launch content checklist (all remaining demo/placeholder strings)
- [ ] Document database/storage backup and restore steps
- [ ] Document lightweight Vercel/Supabase monitoring
- [ ] Write repository `README.md` and `docs/MAINTENANCE.md`
- [ ] Verify `npm run ci` and local production run (`npm run build && npm run start`)
- [ ] **Checkpoint (Launch Gate):** Live URL verified on phone, admin login works, recruit writes to prod DB, demo data purged, sitemap/robots verified
