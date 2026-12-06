# Data & Security Rules

- **Demo data isolation:** Demo data lives exclusively in `lib/demo/` (for pre-DB UI phases) and `supabase/seed/` with `is_demo = true`.
- **Never mix demo and production data silently:** Keep demo and live database paths explicitly controlled (`USE_DEMO_DATA`), and disable dev-only fallbacks in production.
- **Explicit column lists:** Public queries in `lib/queries/` must always specify explicit column lists—never `select('*')`—so private fields (`full_name`, hidden `efootball_id`, application contact info) are never exposed.
- **Server-only service role:** `SUPABASE_SERVICE_ROLE_KEY` and the service-role client must exist only in `lib/supabase/admin.ts` with `import "server-only"`, and never be imported into client code or prefixed with `NEXT_PUBLIC_`.
