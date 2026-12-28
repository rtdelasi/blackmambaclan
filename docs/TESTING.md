# BLACK MAMBA CLAN — Manual Testing Checklists

> Manual QA template organized by build phase. Populate test cases and record pass/fail results (with date, viewport/device, and notes) as each phase is completed.

---

## Phase 1 — Planning & Design Brief
- [ ] `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/PROGRESS.md`, `docs/TESTING.md`, `docs/DESIGN_BRIEF.md` exist and align with `docs/BLACK_MAMBA_CLAN_BUILD_GUIDE.md`
- [ ] `docs/DESIGN_BRIEF.md` accurately describes logo shapes, symbolism, and measured colors from `public/brand/`
- [ ] `docs/PROGRESS.md` lists all 16 phases

**Notes / Sign-off:**
- Date:
- Reviewer:

---

## Phase 2 — Project Setup & Database Connection
- [x] `npm run typecheck`, `npm run lint`, and `npm run build` pass
- [x] `001_core.sql` – `004_views.sql` (plus `005_grants.sql`) applied in order in Supabase SQL Editor without errors
- [x] Initial `super_admin` row inserted into `admin_profiles`
- [x] `npm run dev` / `npm run start` renders `/` with `DB connected`
- [x] `.env.local` is git-ignored; `.env.example` contains variable names only

**Notes / Sign-off:**
- Date:

---

## Phase 3 — Design System & Style Guide (`/styleguide`)
- [x] `/styleguide` renders cleanly at `360px`, `768px`, `1280px` with zero horizontal overflow (verified via headless Chrome/Playwright)
- [x] Production build returns `404` for `/styleguide` (verified via `npm run start`)
- [x] Color tokens in `app/globals.css` match `docs/DESIGN_BRIEF.md` (`Final tokens`)
- [x] Text/background contrast ratios meet WCAG 2.2 AA (`4.5:1+` normal text, `3:1+` large/UI — lowest is `5.29:1`)
- [ ] Keyboard `Tab` focus rings visible on all controls on user's laptop/phone; `Modal` closes via `ESC` (automated ESC verified)
- [ ] `prefers-reduced-motion` disables/reduces animations (manual OS toggle check)

**Notes / Sign-off:**
- Date:

---

## Phase 4 — Layout, Navigation & Homepage
- [x] Sticky header, active link state, and scroll opacity transition work
- [x] Mobile slide-over menu traps focus, locks body scroll, and operates by keyboard (`Enter` + `Escape` focus restore verified)
- [x] All header, hero CTA, section, and footer links resolve (all 18 routes + `sitemap.xml` + `robots.txt` returned HTTP `200`)
- [ ] Animated stats strip counts up once on view (respects `prefers-reduced-motion`) — *verify manually on scroll*
- [ ] Featured players carousel supports keyboard arrows and touch swipe — *verify manually on phone*
- [x] Tested at `360px`, `768px`, `1280px` with zero horizontal overflow (`scrollWidth === innerWidth`)
- [ ] Tested on a physical phone + Lighthouse mobile baseline recorded: Perf ___ / A11y ___ / BP ___ / SEO ___

**Notes / Sign-off:**
- Date:

---

## Phase 5 — Roster & Player Profiles (`/players`, `/players/[slug]`)
- [x] Search by username debounces and updates results
- [x] Role and playstyle filters update the URL and results
- [x] Status filter and sort update the URL query string
- [x] Reloading or pasting a filtered URL in a new tab restores identical results; browser back/forward restores prior filters
- [x] Empty filter state renders with working "Clear filters" button
- [x] Missing `avatar_url` falls back to initials monogram; `full_name` is not selected and eFootball ID is gated by `show_game_id` (source verified)
- [x] Invalid `/players/[slug]` returns HTTP `404`
- [x] Formation SVG renders known formations; unknown formations return no diagram (source guard verified)
- [x] Tested at `360px` with no horizontal overflow and keyboard-only tab traversal
- [x] Profile pages hydrate without browser page errors in production

**Notes / Sign-off:**
- Date: 2026-12-13
- Production browser QA: search `a`, role/playstyle combination, status/sort URL updates and reload restore, back/forward, empty state/clear, profile content/social-link safety, invalid slug `404`, `360px` overflow, and keyboard traversal verified.

---

## Phase 6 — Leadership (`/leadership`, `/leadership/[slug]`)
- [x] Top-ranked leader (`sort_order`) appears as spotlight card; remaining leaders in grid
- [x] SVG hierarchy diagram builds dynamically from leader data
- [x] Leader detail page links to player profile when `member_id` is set; prev/next works
- [x] Missing optional fields hide cleanly with no blank gaps
- [x] Invalid `/leadership/[slug]` returns HTTP `404`
- [x] Tested at `360px` with no horizontal overflow and keyboard-only navigation
- [x] Homepage LeadershipStrip shows ordered leaders from `getLeaders()`

**Notes / Sign-off:**
- Date: 2026-12-13
- Temporarily set a demo leader's optional `experience` to `null`; the section disappeared with other profile content intact. Restored the original demo value and confirmed it appears in the final production build.

---

## Phase 7 — Hall of Fame & About (`/hall-of-fame`, `/hall-of-fame/[slug]`, `/about`)
- [x] Category and year filters work; empty combined-filter state displays properly
- [x] Filtered URL can be opened in a new tab and restores the same results
- [x] All six achievement cards open valid `/hall-of-fame/[slug]` detail pages; tournament detail routing also works
- [x] Linked champion/member avatars route to `/players/[slug]`
- [x] Achievement and About metadata/Open Graph fields render correctly
- [x] Invalid `/hall-of-fame/[slug]` returns HTTP `404`
- [x] Shared `Timeline` component reads cleanly at `360px`; history entries alternate on desktop with no horizontal overflow
- [x] `/about` renders all placeholder sections, the leadership hierarchy, and a visible placeholder badge
- [x] Featured Rivalries stays hidden because no rivalry-tagged tournament or announcement data exists
- [x] Keyboard-only navigation begins at the skip link and reaches page controls
- [x] `npm run typecheck`, `npm run lint`, and `npm run build` pass

**Notes / Sign-off:**
- Date: 2026-12-13
- Browser QA: category `individual` + year `2026` returns one result; category `award` + year `2026` returns the empty state. Reopening the filtered URL in a new tab restores selections/results. All six achievement detail paths returned HTTP `200`; an unknown slug returned `404`. The About timeline was checked at 360px and 1280px; no overflow, with left/right desktop alternation.
- Build was run in an isolated workspace copy because a development server was already running in the repository.

---

## Phase 8 — Recruitment System (`/recruit`, `/recruit/thanks`)
- [x] All 3 form steps validate per step and preserve field values on Back/Next
- [x] Invalid fields show inline `aria-describedby` errors and focus moves to first invalid field
- [x] Valid submission persists a record to the dev `.data/` fallback and redirects to `/recruit/thanks`
- [x] Direct visit redirects from `/recruit/thanks`; refresh after submission remains on the confirmation page
- [x] Honeypot submission returns success-looking state without storing data
- [x] 4th submission within 1 hour from same IP is rejected by rate limit with friendly error
- [x] Tested at `360px` with no horizontal overflow; keyboard navigation through steps and review verified
- [ ] Complete the full application end-to-end using keyboard only
- [ ] Supabase-backed persistence verified (configured-path test returned a generic storage failure in this environment)

**Notes / Sign-off:**
- Date: 2026-12-14
- Schema unit tests: 16 passed. Valid dev-fallback submissions produced three records; the honeypot produced no record; the fourth submission was rejected with the friendly rate-limit message. `/recruit/thanks` survived refresh and a direct visit redirected to `/recruit`.
- Supabase persistence was not confirmed; the local fallback was tested with Supabase credentials removed from an isolated verification workspace. `IP_HASH_SALT` must be a unique secret of at least 32 characters for submissions.
- Keyboard navigation reached the review screen, but the complete form was not submitted using keyboard alone.
- `npm run typecheck`, `npm run lint`, and `npm test` passed after the final changes (16 tests). `npm run build` passed in the isolated workspace; it was not rerun in the repository to avoid disturbing the existing development server.

---

## Phase 9 — Media & Highlights (`/media`)
- [x] Filter chips (`All`, `Images`, `Videos`, tournaments) filter gallery items accurately; combined filters, empty state, clear action, and reload restoration work
- [x] Image lightbox opens inside `Modal`, navigates via arrow keys/swipe, closes on `ESC`, returns focus to trigger
- [x] Video items display thumbnail first; no iframe or video resource request occurs until clicked; activated embed has `autoplay=0`
- [x] Unsupported video hosts rejected by validation
- [x] CLS remained `0` under throttled 3G; reserved thumbnail frames retained their dimensions; `360px` layout has no horizontal overflow
- [x] Homepage highlight deep link opens the selected media item; query pagination tests cover subsequent pages

**Notes / Sign-off:**
- Date: 2026-12-15
- Production browser QA: `kind=video` showed two items; combining Videos with the Obsidian tournament showed the empty state, and reloading preserved both filters. Clearing restored all six. Homepage highlight deep link opened its matching lightbox item.
- Lightbox arrow key and synthetic touch swipe moved between images; Escape closed it and restored focus to the originating button. Video inspection found zero iframes/video resources before “Load video”; after activation, the URL was `youtube-nocookie.com` with `autoplay=0`.
- At 360px, one-column gallery and `scrollWidth === clientWidth`; under 400ms/150kbps throttling, CLS was `0` with lazy images pending. Load more was not visible because all six demo items fit within the 12-item first page; pagination is covered by query tests.
- `npm run typecheck`, `npm run lint`, and `npm test` pass. Turbopack production build passed in the isolated workspace.

---

## Phase 10 — Database Integration & Authentication
- [ ] All public pages render seeded Supabase data (`is_demo = true`) with `USE_DEMO_DATA=false`
- [ ] `USE_DEMO_DATA=true` cleanly toggles local demo mode
- [ ] `npm run seed:demo -- --dry-run` loads all demo datasets; `npm run seed:demo` upserts them via the service-role client and is safe to repeat
- [ ] Public queries use explicit projections and return the same camelCase fields as the demo-backed signatures; `full_name` is never returned and hidden eFootball IDs are null
- [ ] Missing site/about/recruitment settings use typed safe defaults; seeded settings are served through the query layer
- [ ] Unauthenticated visit to `/admin` redirects to `/login`
- [ ] Authenticated `/admin` renders without a blocking-prerender `Date.now()` error and streams a non-sensitive fallback
- [ ] `/login?error=unauthorized` and `/login?error=credentials` show the correct messages after the Suspense fallback streams in
- [ ] Wrong password returns generic error without disclosing account existence
- [ ] Authenticated user without an `admin_profiles` row is signed out and shown "not authorized"
- [ ] Sign out clears HTTP-only session cookie and revokes `/admin` access
- [ ] Optional Google sign-in is hidden unless `NEXT_PUBLIC_SUPABASE_GOOGLE_ENABLED=true`; configured callback rejects non-staff accounts

**Notes / Sign-off:**
- Date:
- Record whether the configured Supabase project was seeded and whether the same seed was run twice. Do not copy secret environment values into this file.
- Current implementation checks: `npm run typecheck`, `npm run lint`, `npm test` (27 tests), and the seed script dry-run pass. The production build compiles/type-checks but stops at static page collection against an empty mock database because Cache Components requires non-empty static params. Live seeding, query shape comparison, and account login/rejection/logout have not been verified; no database writes were made.

---

## Phase 11 — Admin Dashboard & CMS (`/admin/*`)
- [ ] **11a Members:** create, edit, upload/crop 4:5 avatar, toggle featured/verified/gamer-of-month (single GOM enforced), deactivate/reactivate, delete with confirm, public `/players` updates immediately
- [ ] **11b Leaders:** create, edit, up/down reorder, responsibilities list, member link, public `/leadership` updates
- [ ] **11c Achievements & Tournaments:** create, edit, link members, upload cover, publish/featured toggles, public `/hall-of-fame` updates
- [ ] **11d Media:** multi-image upload, validated video URLs, tags, publish toggle, delete cleans up storage object
- [ ] **11e Applications (`admin`/`super`):** filter by status, private notes, status transitions, Convert to Member pre-fills form and updates notes, WhatsApp reply templates copy cleanly; **blocked for `editor`**
- [ ] **11f Announcements:** create, markdown sanitized preview, pin, schedule `publish_at`, draft/publish toggle
- [ ] **11g Site Settings (`admin`/`super`):** update slogan, about copy, requirements, social links, stats overrides; **blocked for `editor`**
- [ ] **11h Users (`super_admin`):** invite admin, change role, remove user, cannot self-demote/delete last `super_admin`; **blocked for `editor` and `admin`**
- [ ] **11i Audit Log & Demo Purge:** audit entries recorded per mutation; Demo Purge shows counts, requires `"PURGE DEMO"`, deletes only `is_demo = true` rows + files
- [ ] Tested on mobile viewport / phone (bottom tab bar, single-column forms, unsaved-changes prompt)

**Notes / Sign-off:**
- Date: 2026-12-20
- Step 11.0 + 11a (Members): `npm run typecheck`, `npm run lint`, and `npm test` (30 tests, including 3 new `memberSchema` tests) pass. `npm run build` compiled (`6.7s`) and passed TypeScript (`22.8s`), stopping at `generateStaticParams` on `/leadership/[slug]` and `/hall-of-fame/[slug]` against the unseeded local mock DB (same Phase 10 Cache Components behavior). Live browser CRUD, avatar upload, and role isolation checks remain to be executed against a configured Supabase project.
- Step 11b (Leaders): `npm run typecheck`, `npm run lint`, and `npm test` (32 tests, including 2 new `leaderSchema` tests) pass. Live browser CRUD, up/down reorder, and member linking remain to be executed against a configured Supabase project.
- Step 11c (Achievements & Tournaments): `npm run typecheck`, `npm run lint`, and `npm test` (35 tests, including 3 new `achievementSchema`/`tournamentSchema` tests) pass. Cross-table slug uniqueness, cover upload/cleanup, and member multi-select require live Supabase verification.
- Step 11d (Media): `npm run typecheck`, `npm run lint`, and `npm test` (37 tests, including 2 new `mediaVideoSchema`/`parseMediaTags` tests) pass. Multi-image upload, storage cleanup on delete, and `/media` revalidation require live Supabase verification.
- Step 11e (Applications): `npm run typecheck`, `npm run lint`, and `npm test` (37 tests) pass. Editor block (`/admin/applications` & `/admin/applications/[id]` via `requireAdmin()`), status workflow, Convert to Member, and WhatsApp template copy require live Supabase verification.
- Step 11f (Announcements): `npm run typecheck`, `npm run lint`, and `npm test` (42 tests, including 3 `markdown.test.ts` and 2 `announcement.test.ts` tests) pass. Scheduled `publish_at`, pin, and `/news` revalidation require live Supabase verification.
- Step 11g (Site Settings): `npm run typecheck`, `npm run lint`, and `npm test` (44 tests, including 2 new `settings.test.ts` tests) pass. Editor access blocking (`requireAdmin()`), live upsert to `site_settings`, and public `/`, `/about`, `/recruit` revalidation require live Supabase verification.
- Step 11h (Users): `npm run typecheck`, `npm run lint`, and `npm test` (47 tests, including 3 new `user.test.ts` tests) pass. Editor/admin blocking (`requireSuper()`), email invite via `admin.ts`, role changes, and last-super-admin guard require live Supabase verification.
- Step 11i (Audit Log & Demo Purge): `npm run typecheck`, `npm run lint`, and `npm test` (47 tests) pass. Audit log filtering, `is_demo` counts, `"PURGE DEMO"` confirmation, and storage cleanup require live Supabase verification.

---

## Phase 12 — Advanced Features & Animation Polish
- [x] Snake canvas animates behind homepage hero and `/about` only; no canvas on admin routes
- [x] Reduced-motion preference renders a single static frame; changing motion preference toggles animation
- [x] Animation pauses when the hero region leaves view and resumes when visible
- [x] Canvas uses token colors, DPR cap 2, 24fps cap, and cleaned-up observers/listeners
- [x] Verified no horizontal overflow at 360px, 768px, and 1280px; hero/About text contrast remains above AA
- [x] Paired mobile Lighthouse (Lighthouse 13.8, 40ms RTT, 1,638kbps, 1x CPU): before/after scores Performance 100/100, Accessibility 100/100, Best Practices 100/100, SEO 100/100. FCP 627/773ms, LCP 1,210/773ms, TBT 82/0ms, CLS 0/0. Default simulated-mobile scores showed high run-to-run variance.
- [ ] `/leaderboard` displays `member_leaderboard` rankings, podium, sortable columns, mobile cards, empty state
- [ ] Admin Match Entry CRUD updates `/leaderboard`, player last-5 results, W/D/L strip, and homepage stats
- [ ] Gamer of the Month displays on homepage
- [ ] `/players/compare?a=...&b=...` compares two players and formations cleanly
- [ ] Verified badge renders with explanatory tooltip
- [ ] `prefers-reduced-motion` disables parallax, count-ups, and auto-advance; Lighthouse mobile Perf within 3 pts of Phase 4 baseline

**Notes / Sign-off:**
- Date: 2026-12-15
- Browser QA verified the 360px canvas dimensions, motion preference, off-screen pause, admin exclusion, and widths 768px/1280px. Estimated brightest-pixel contrast was 11.1:1 (hero) and 11.6:1 (About), compared with 12.4:1 over the plain background; brand tokens were not changed.

---

## Phase 13 — Security Audit & Hardening
- [ ] `docs/SECURITY_AUDIT.md` completed with `pg_tables`/`pg_policies` output
- [ ] Two-account isolation test (`anon` and `editor`) fails all forbidden reads/writes
- [ ] `SUPABASE_SERVICE_ROLE_KEY` absent from client bundle; `"server-only"` present in `lib/supabase/admin.ts`
- [ ] Login rate limit blocks >5 failed attempts per 15 min per IP hash
- [ ] CSP and security headers active; fonts, images, Supabase, and video embeds work without console errors
- [ ] `npm audit` shows zero unaddressed high/critical vulnerabilities

**Notes / Sign-off:**
- Date:

---

## Phase 14 — Responsive & Accessibility Pass
- [ ] All public and admin routes verified at `360`, `390`, `768`, `1024`, `1280`, `1536` px and phone landscape
- [ ] Minimum `44×44` px tap targets verified on mobile
- [ ] Full keyboard-only walkthrough completes without focus traps or invisible focus indicators
- [ ] Screen reader / landmark / heading hierarchy / contrast AA checks pass across all routes
- [ ] Route-by-route pass/fail matrix recorded below:

| Route | 360px | Desktop | Keyboard | Contrast AA | Notes |
|---|---|---|---|---|---|
| `/` | | | | | |
| `/about` | | | | | |
| `/players` | | | | | |
| `/players/[slug]` | | | | | |
| `/players/compare` | | | | | |
| `/leadership` | | | | | |
| `/leadership/[slug]` | | | | | |
| `/hall-of-fame` | | | | | |
| `/hall-of-fame/[slug]` | | | | | |
| `/media` | | | | | |
| `/news` | | | | | |
| `/news/[slug]` | | | | | |
| `/leaderboard` | | | | | |
| `/recruit` | | | | | |
| `/login` | | | | | |
| `/admin/*` | | | | | |

---

## Phase 15 — Automated Testing & Performance
- [ ] `npm run test` (Vitest) passes all unit tests
- [ ] Playwright E2E critical flows pass against isolated test DB
- [ ] Lighthouse mobile targets met (Perf `90+`, A11y `95+`, BP `95+`, SEO `95+`, LCP `<2.5s`, CLS `<0.1`)
- [ ] Per-route first-load JS bundle checked (`<= 200 kB` where practical)
- [ ] `npm run ci` (`typecheck`, `lint`, `test`, `build`) passes cleanly

**Notes / Sign-off:**
- Date:

---

## Phase 16 — Deployment & Launch Gate
- [ ] `docs/DEPLOYMENT.md`, `README.md`, and `docs/MAINTENANCE.md` created
- [ ] Local production verification (`npm run build && npm run start` with prod flags) passes
- [ ] Vercel env vars and Supabase Auth URLs configured
- [ ] Live site tested on mobile phone (public pages, `/recruit` submission, `/login`, `/admin`)
- [ ] Real clan data entered and Demo Purge executed
- [ ] `sitemap.xml` and `robots.txt` verified on live domain

**Launch Sign-off:**
- Date:
- URL:
