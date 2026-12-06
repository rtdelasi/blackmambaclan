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
