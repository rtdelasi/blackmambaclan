-- 005_grants.sql
-- Explicit least-privilege table/view grants for anon and authenticated roles.
-- Required on Supabase projects where default table privileges are not auto-granted.

grant usage on schema public to anon, authenticated;

-- Public tables: anon can only SELECT (RLS restricts to published/active rows)
grant select on table
  members,
  leaders,
  tournaments,
  achievements,
  member_achievements,
  matches,
  media,
  announcements,
  site_settings
to anon;

-- Authenticated users: table privileges gated by RLS (is_staff / is_admin / is_super)
grant select, insert, update, delete on table
  members,
  leaders,
  tournaments,
  achievements,
  member_achievements,
  matches,
  media,
  announcements,
  site_settings
to authenticated;

-- Applications: anon can INSERT only; authenticated admin+ gated by RLS
grant insert on table applications to anon;
grant select, insert, update, delete on table applications to authenticated;

-- Admin-only tables: zero privileges for anon; authenticated gated by RLS
grant select, insert, update, delete on table admin_profiles to authenticated;
grant select, insert on table audit_log to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Views
grant select on clan_stats, member_leaderboard to anon, authenticated;
