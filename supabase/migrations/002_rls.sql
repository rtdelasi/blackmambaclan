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
