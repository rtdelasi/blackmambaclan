# BLACK MAMBA CLAN — Architecture & Technology Decisions

> Records all core technology choices from [BLACK_MAMBA_CLAN_BUILD_GUIDE.md](BLACK_MAMBA_CLAN_BUILD_GUIDE.md) (Section 10), why they were selected, what was rejected, and any pending decisions to resolve in later phases.

---

## 1. Core Stack Decisions

| Area | Chosen Solution | Reason | Rejected Alternatives |
|---|---|---|---|
| **Framework** | **Next.js (App Router) + TypeScript (strict)** | React Server Components deliver fast mobile loads and strong SEO; Server Actions allow public site and Admin CMS to live in one type-safe codebase without maintaining a separate backend. | **Separate React SPA + Node/Express API** (doubles deployment, auth wiring, and type maintenance); **Astro** (less suited for rich interactive multi-step forms and full Admin CRUD). |
| **Database & Storage** | **Supabase (PostgreSQL + Storage + RLS)** | Free tier covers launch traffic; Postgres relational schema + views (`clan_stats`, `member_leaderboard`) fit rosters, tournaments, and matches; Row Level Security enforces permissions at the DB layer; Storage handles `avatars` and `media`. | **Self-hosted Postgres + S3/Cloudinary** (extra infra, billing, and auth plumbing); **Firebase/Firestore** (weak relational joins for `member_achievements`, `matches`, and SQL views); **Headless CMS (Sanity/Strapi)** (unnecessary cost/overhead when a custom clan admin covers applications and match workflows). |
| **Authentication** | **Supabase Auth + `@supabase/ssr` (HTTP-only cookies)** | Integrates directly with Postgres `auth.uid()` inside RLS policies (`is_staff()`, `is_admin()`, `is_super()`); cookie sessions work seamlessly across Next.js Middleware, Server Components, and Server Actions; supports invite-only admins + optional Google PKCE. | **NextAuth / Auth.js** (requires bridging JWTs manually into Supabase RLS); **Custom JWT/session auth** (high security risk, reinvents password hashing and token rotation). |
| **Styling** | **Tailwind CSS + CSS Variable Tokens** | Utility classes speed up responsive mobile-first builds (`360px`–`1536px`) while CSS custom properties in `app/globals.css` enforce strict logo-derived monochrome theming from a single source of truth. | **CSS-in-JS (styled-components / Emotion)** (runtime overhead, poor Server Component ergonomics); **Component kits (MUI / Chakra)** (impose generic styling that fights a custom dark esports identity). |
| **Animation** | **Motion (`framer-motion`)** | Declarative viewport scroll reveals, layout transitions, and built-in `prefers-reduced-motion` support (`useReducedMotion`) keep motion purposeful and accessible. | **GSAP** (heavier imperative setup and licensing considerations); **Pure CSS keyframes only** (harder to coordinate shared layout transitions, staggers, and accessible modal exits). |
| **Forms & Validation** | **React Hook Form + Zod (`@hookform/resolvers`)** | Minimal re-renders on mobile multi-step forms (`/recruit`); one Zod schema validates both the browser form and the Server Action payload with typed errors. | **Uncontrolled native forms + manual validation** (duplicative client/server error handling); **Formik** (heavier, slower maintenance, weaker TypeScript inference). |
| **Hosting** | **Vercel (Hobby tier)** | Native Next.js App Router support, automatic preview deployments per branch/PR, global edge caching, and built-in `next/image` optimization on the free tier. | **Self-hosted VPS / Docker** (manual SSL, scaling, and image optimization upkeep); **Netlify / Cloudflare Pages** (Next.js App Router + Server Actions features land first and most reliably on Vercel). |

---

## 2. Supporting Tooling Decisions

| Area | Chosen Solution | Reason | Rejected Alternatives |
|---|---|---|---|
| **Icons** | **`lucide-react`** | Tree-shakeable, clean stroke icons matching minimal monochrome esports UI. | **Heroicons / FontAwesome** (heavier bundle or fewer UI/admin icons). |
| **Server-Module Guard** | **`server-only`** | Required by Phase 2 Step 5 (`lib/supabase/admin.ts` imports `"server-only"`) to trigger a build-time error if the service-role Supabase client is ever imported into a Client Component. | **Convention-only comments** (offers no compiler/bundler enforcement against accidental key leakage). |
| **Class Merging** | **`clsx` + `tailwind-merge` (`cn()`)** | Predictable conditional styling and safe Tailwind class overrides in reusable `components/ui/*`. | **Manual string concatenation** (prone to conflicting Tailwind utility classes). |
| **Spam & Abuse Protection** | **Honeypot field + DB-backed `ip_hash` rate limit** | Zero cost, zero external script bloat on mobile, protects `/recruit` without degrading UX; optional Cloudflare Turnstile upgrade path if spam escalates. | **reCAPTCHA** (heavy third-party scripts, privacy/UX friction on mobile). |
| **Testing** | **Vitest (unit) + Playwright (E2E)** | Fast TypeScript unit tests for Zod schemas/mappers/utils; real browser coverage for filter URLs, recruitment submission, auth redirects, and role boundaries. | **Jest** (slower ESM/TS setup with Next.js App Router); **Cypress** (heavier runner and slower CI compared to Playwright). |
| **Formatting & Linting** | **ESLint (Next.js config) + Prettier** | Consistent code style and static checks enforced via `npm run ci`. | **Manual formatting** (noisy diffs across phases). |

---

## 3. Pending Decisions (To Be Finalized When Reached)

| Phase | Decision Needed | Constraint / Policy |
|---|---|---|
| **Phase 3** | Final surface tint (`#0B0B0C` pure neutral vs. `#0B0C0E` subtle cool-slate) | Must verify WCAG 2.2 AA (`4.5:1+` text contrast) against `--bg` (`#050506`) in `DESIGN_BRIEF.md`. |
| **Phase 8** | **Resolved:** use the server-only service-role client in `lib/supabase/admin.ts` for the rate-limit count and insert; keep `anon` without `SELECT` on `applications`. Local `.data/` storage is used only when Supabase is unconfigured and is disabled in production. | Set a unique `IP_HASH_SALT` of at least 32 characters before enabling submissions. The existing applications schema has no consent column, so consent is currently required but not separately persisted; add a column in Phase 10 if that audit record is required. Verify Supabase storage with a working project configuration before release. |
| **Phase 11a** | Avatar 4:5 cropper implementation (native HTML5 Canvas vs. tiny dependency) | Must justify in this table before installing any new dependency. |
| **Phase 11f** | **Resolved:** dependency-free HTML-escaping Markdown renderer (`lib/utils/markdown.ts`) | Escapes all raw HTML before formatting and restricts links to `http(s):` and relative paths; tested in `lib/utils/markdown.test.ts`. |
| **Phase 13** | `002_rls.sql` editor `DELETE` restriction (`is_staff()` → `is_admin()`) & login rate-limit store | Keep Phase 2 SQL verbatim first, then apply hardened migration in Phase 13 (or earlier if approved). |
