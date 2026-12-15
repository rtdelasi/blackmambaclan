begin;

insert into members (
  slug, username, clan_role, bio, playstyle, favorite_formation, efootball_id,
  show_game_id, device, team_strength, division, social_links, status,
  is_featured, is_verified, is_gamer_of_month, joined_at, sort_order, is_demo
) values
  ('viper-kane', 'ViperKane', 'Striker Lead', 'Clinical finisher specializing in high-tempo counter transitions and tight-box dribbling.', 'quick_counter', '4-2-1-3', 'AS-849-201-442', true, 'iPhone 15 Pro', 3180, 'Division 1', '{"tiktok":"https://tiktok.com"}', 'active', true, true, true, '2023-03-14', 1, true),
  ('shadow-nkosi', 'ShadowNkosi', 'Midfield Anchor', 'Controls tempo in the double pivot and shuts down central through-ball lanes.', 'possession', '4-2-3-1', 'AS-849-201-442', true, 'Galaxy S24 Ultra', 3145, 'Division 1', '{"youtube":"https://youtube.com"}', 'active', true, true, false, '2023-04-02', 2, true),
  ('fang-okoro', 'FangOkoro', 'Wing Specialist', 'Explosive wide runner creating cut-back chances and back-post overloads.', 'out_wide', '4-3-3', 'AS-849-201-442', true, 'iPad Pro M2', 3120, 'Division 1', '{"instagram":"https://instagram.com"}', 'active', true, true, false, '2023-06-19', 3, true),
  ('obsidian-zayn', 'ObsidianZayn', 'Defensive Wall', 'Manual-switching center-back specialist with a clean-sheet record in clan wars.', 'long_ball_counter', '5-3-2', 'AS-849-201-442', true, 'ROG Phone 8', 3095, 'Division 1', '{}', 'active', true, true, false, '2023-08-11', 4, true),
  ('kuro-mamba', 'KuroMamba', 'Playmaker', 'Creative AMF threading early weighted passes between fullbacks and center backs.', 'possession', '4-1-2-3', 'AS-849-201-442', true, 'iPhone 14 Pro', 3080, 'Division 1', '{}', 'active', true, false, false, '2023-09-25', 5, true),
  ('toxin-diallo', 'ToxinDiallo', 'Pressing Forward', 'Relentless front-line press who forces turnovers in the opponent''s defensive third.', 'quick_counter', '4-2-2-2', 'AS-849-201-442', true, 'OnePlus 12', 3055, 'Division 2', '{}', 'active', false, true, false, '2024-01-12', 6, true),
  ('silver-kofi', 'SilverKofi', 'Set-Piece Tactician', 'Dead-ball specialist and clutch late-game substitute in best-of-three series.', 'long_ball', '4-4-2', 'AS-849-201-442', true, 'Pixel 8 Pro', 3030, 'Division 2', '{}', 'active', false, false, false, '2024-02-08', 7, true),
  ('apex-tunde', 'ApexTunde', 'Box-to-Box', 'High-stamina CMF covering both penalty boxes across 90-minute tournament legs.', 'quick_counter', '4-3-1-2', 'AS-849-201-442', true, 'iPhone 15', 3040, 'Division 2', '{}', 'active', false, true, false, '2024-03-17', 8, true),
  ('onyx-mensah', 'OnyxMensah', 'Fullback Overlap', 'Disciplined defensive fullback who times overlapping crosses cleanly.', 'out_wide', '3-5-2', 'AS-849-201-442', true, 'Galaxy S23', 2990, 'Division 2', '{}', 'active', false, false, false, '2024-05-03', 9, true),
  ('strike-farid', 'StrikeFarid', 'Counter Striker', 'Direct two-pass counter runner built for knockout tiebreakers.', 'long_ball_counter', '4-2-1-3', 'AS-849-201-442', true, 'Xiaomi 14', 3015, 'Division 2', '{}', 'active', false, false, false, '2024-07-21', 10, true),
  ('venom-reid', 'VenomReid', 'Co-op Specialist', 'Coordinates synchronized pressing triggers in 2v2 and 3v3 clan co-op lobbies.', 'possession', '4-2-3-1', 'AS-849-201-442', true, 'iPhone 13 Pro', 2975, 'Division 3', '{}', 'active', false, false, false, '2024-09-10', 11, true),
  ('ghost-amara', 'GhostAmara', 'Trial Graduate', 'Recently promoted from academy scrims after an unbeaten qualification run.', 'quick_counter', '4-3-3', 'AS-849-201-442', true, 'Poco F6', 2950, 'Division 3', '{}', 'active', false, false, false, '2025-01-05', 12, true)
on conflict (slug) do update set
  username = excluded.username, clan_role = excluded.clan_role, bio = excluded.bio,
  playstyle = excluded.playstyle, favorite_formation = excluded.favorite_formation,
  efootball_id = excluded.efootball_id, show_game_id = excluded.show_game_id,
  device = excluded.device, team_strength = excluded.team_strength,
  division = excluded.division, social_links = excluded.social_links,
  status = excluded.status, is_featured = excluded.is_featured,
  is_verified = excluded.is_verified, is_gamer_of_month = excluded.is_gamer_of_month,
  joined_at = excluded.joined_at, sort_order = excluded.sort_order, is_demo = true;

insert into leaders (
  slug, alias, position, bio, responsibilities, experience, statement,
  member_id, sort_order, is_active, is_demo
) values
  ('viper-kane-founder', 'ViperKane', 'Founder & Clan President', 'Founded Black Mamba Clan in 2023 to unite disciplined mobile competitors under a structured esports standard.', array['Overall clan vision and competitive direction','Inter-clan alliance and tournament invitations','Final roster and leadership approvals'], '4+ years competitive eFootball Mobile, multiple Division 1 top-100 finishes.', 'Discipline wins the matches that talent alone leaves behind.', (select id from members where slug = 'viper-kane'), 1, true, true),
  ('shadow-nkosi-captain', 'ShadowNkosi', 'First-Team Captain', 'Leads match-day lineups, tactical bans, and live adjustments during major clan wars.', array['Weekly scrimmage scheduling and lineup selection','Match-day tactical briefings','Mentoring Division 1 starters'], '3+ years eFootball Mobile captaincy across regional leagues.', 'Control the midfield, control the clock, finish clean.', (select id from members where slug = 'shadow-nkosi'), 2, true, true),
  ('obsidian-zayn-tactics', 'ObsidianZayn', 'Vice Captain & Tactical Analyst', 'Breaks down opponent formations, pressing triggers, and defensive set-piece coverage.', array['Opponent scouting and formation counters','VOD review and defensive drills','Backup match-day captain'], 'Specialist in compact 5-back and 4-2-3-1 tournament setups.', 'A zero-conceded leg is already half a series won.', (select id from members where slug = 'obsidian-zayn'), 3, true, true),
  ('fang-okoro-recruiter', 'FangOkoro', 'Head of Recruitment & Trials', 'Evaluates incoming applicants through structured trial lobbies and mentality checks.', array['Reviewing recruitment applications','Hosting 3-match trial evaluations','Onboarding accepted squad members'], 'Scouted 15+ Division 1 & 2 starters since 2023.', 'We test composure under pressure, not just team strength.', (select id from members where slug = 'fang-okoro'), 4, true, true),
  ('kuro-mamba-ops', 'KuroMamba', 'Media & Operations Lead', 'Manages match highlights, tournament brackets, announcements, and community standards.', array['Highlight curation and social publishing','Tournament registration and brackets','Clan code-of-conduct enforcement'], 'Tournament organizer and esports content coordinator.', 'Every clean strike deserves to be documented.', (select id from members where slug = 'kuro-mamba'), 5, true, true)
on conflict (slug) do update set
  alias = excluded.alias, position = excluded.position, bio = excluded.bio,
  responsibilities = excluded.responsibilities, experience = excluded.experience,
  statement = excluded.statement, member_id = excluded.member_id,
  sort_order = excluded.sort_order, is_active = true, is_demo = true;

insert into tournaments (
  slug, name, organizer, starts_on, ends_on, result, description, cover_url,
  is_published, is_demo
) values
  ('obsidian-mobile-invitational-2026', 'Obsidian Mobile Invitational', 'Apex Mobile League', '2026-08-10', '2026-08-24', 'Champions', '16-clan knockout invitational across Division 1 squads.', '/brand/og-image.png', true, true),
  ('pan-continental-efootball-cup', 'Pan-Continental eFootball Cup', 'eFM Pro Series', '2026-05-02', '2026-05-19', 'Champions', 'Month-long clan league culminating in a best-of-five grand final.', '/brand/og-image.png', true, true),
  ('midnight-rivals-clash', 'Midnight Rivals Clash', 'Vanguard Community', '2025-11-14', '2025-11-16', 'Runners-up', 'High-intensity weekend blitz against top-8 regional rivals.', '/brand/og-image.png', true, true),
  ('founders-shield-2024', 'Founders Shield 2024', 'Black Mamba Invitational', '2024-09-01', '2024-09-15', 'Champions', 'Inaugural inter-clan showcase marking our first major silverware.', '/brand/og-image.png', true, true)
on conflict (slug) do update set
  name = excluded.name, organizer = excluded.organizer,
  starts_on = excluded.starts_on, ends_on = excluded.ends_on,
  result = excluded.result, description = excluded.description,
  cover_url = excluded.cover_url, is_published = true, is_demo = true;

insert into achievements (
  slug, title, description, achieved_on, category, tournament_id, image_url,
  is_featured, is_published, is_demo
) values
  ('obsidian-invitational-champions', 'Obsidian Invitational Champions', 'Closed out the 16-clan bracket 3–1 in the grand final with two consecutive clean sheets.', '2026-08-24', 'clan', (select id from tournaments where slug = 'obsidian-mobile-invitational-2026'), '/brand/og-image.png', true, true, true),
  ('pan-continental-cup-winners', 'Pan-Continental Cup Winners', 'Finished top of Group A unbeaten before sweeping the semifinal and final.', '2026-05-19', 'clan', (select id from tournaments where slug = 'pan-continental-efootball-cup'), '/brand/og-image.png', true, true, true),
  ('golden-boot-viper-kane', 'Golden Boot — 28 Tournament Goals', 'ViperKane led all competitors across the Pan-Continental Cup with 28 goals in 14 legs.', '2026-05-19', 'individual', (select id from tournaments where slug = 'pan-continental-efootball-cup'), null, true, true, true),
  ('midnight-rivals-finalist', 'Midnight Rivals Finalist', 'Reached the weekend grand final in a razor-close penalty shootout tiebreaker.', '2025-11-16', 'clan', (select id from tournaments where slug = 'midnight-rivals-clash'), null, false, true, true),
  ('hundred-clan-wins-milestone', '100 Official Clan War Wins', 'Surpassed 100 documented competitive clan war victories since founding in 2023.', '2026-02-09', 'milestone', null, null, false, true, true),
  ('defensive-mvp-obsidian-zayn', 'Best Defensive Record Award', 'Conceded only 4 goals across 10 knockout fixtures during the Founders Shield.', '2024-09-15', 'award', (select id from tournaments where slug = 'founders-shield-2024'), null, false, true, true)
on conflict (slug) do update set
  title = excluded.title, description = excluded.description,
  achieved_on = excluded.achieved_on, category = excluded.category,
  tournament_id = excluded.tournament_id, image_url = excluded.image_url,
  is_featured = excluded.is_featured, is_published = true, is_demo = true;

insert into member_achievements (member_id, achievement_id)
select members.id, achievements.id
from (values
  ('viper-kane', 'obsidian-invitational-champions'),
  ('shadow-nkosi', 'obsidian-invitational-champions'),
  ('obsidian-zayn', 'obsidian-invitational-champions'),
  ('viper-kane', 'pan-continental-cup-winners'),
  ('fang-okoro', 'pan-continental-cup-winners'),
  ('kuro-mamba', 'pan-continental-cup-winners'),
  ('viper-kane', 'golden-boot-viper-kane'),
  ('shadow-nkosi', 'midnight-rivals-finalist'),
  ('toxin-diallo', 'midnight-rivals-finalist'),
  ('viper-kane', 'hundred-clan-wins-milestone'),
  ('shadow-nkosi', 'hundred-clan-wins-milestone'),
  ('obsidian-zayn', 'hundred-clan-wins-milestone'),
  ('obsidian-zayn', 'defensive-mvp-obsidian-zayn')
) as links(member_slug, achievement_slug)
join members on members.slug = links.member_slug
join achievements on achievements.slug = links.achievement_slug
on conflict do nothing;

insert into media (
  id, kind, title, caption, url, thumbnail_url, tournament_id, member_id,
  tags, is_published, is_demo, created_at
) values
  ('00000000-0000-4000-8000-000000000101', 'image', 'Obsidian Invitational Trophy Lift', 'Grand final 3–1 victory snapshot — August 2026.', '/brand/og-image.png', '/brand/og-image.png', (select id from tournaments where slug = 'obsidian-mobile-invitational-2026'), (select id from members where slug = 'viper-kane'), array['champions','trophy','final'], true, true, '2026-08-25T18:00:00Z'),
  ('00000000-0000-4000-8000-000000000102', 'video', 'ViperKane 90th-Minute Counter Strike', 'Three-touch transition winner in the Pan-Continental Cup semifinal.', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', '/brand/og-image.png', (select id from tournaments where slug = 'pan-continental-efootball-cup'), (select id from members where slug = 'viper-kane'), array['highlight','goal','counter'], true, true, '2026-05-18T20:30:00Z'),
  ('00000000-0000-4000-8000-000000000103', 'image', 'Division 1 Starting Five Lineup', 'Pre-match tactical briefing ahead of Midnight Rivals Clash.', '/brand/mainlogo.png', '/brand/mainlogo.png', (select id from tournaments where slug = 'midnight-rivals-clash'), (select id from members where slug = 'shadow-nkosi'), array['squad','tactics'], true, true, '2025-11-15T14:00:00Z'),
  ('00000000-0000-4000-8000-000000000104', 'video', 'ObsidianZayn Clean-Sheet Defensive Reel', 'Manual interception and last-ditch tackle compilation.', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', '/brand/og-image.png', (select id from tournaments where slug = 'founders-shield-2024'), (select id from members where slug = 'obsidian-zayn'), array['defense','highlights'], true, true, '2025-09-20T16:15:00Z'),
  ('00000000-0000-4000-8000-000000000105', 'image', 'Founders Shield 2024 Crest', 'Our first inter-clan tournament win since establishing in 2023.', '/brand/mainlogo.png', '/brand/mainlogo.png', (select id from tournaments where slug = 'founders-shield-2024'), null, array['history','founders'], true, true, '2024-09-16T10:00:00Z'),
  ('00000000-0000-4000-8000-000000000106', 'image', 'Co-op Lobby Scrimmage Recap', '2v2 pressing synchronization drill with the academy squad.', '/brand/og-image.png', '/brand/og-image.png', null, (select id from members where slug = 'venom-reid'), array['training','coop'], true, true, '2026-07-11T19:00:00Z')
on conflict (id) do update set
  kind = excluded.kind, title = excluded.title, caption = excluded.caption,
  url = excluded.url, thumbnail_url = excluded.thumbnail_url,
  tournament_id = excluded.tournament_id, member_id = excluded.member_id,
  tags = excluded.tags, is_published = true, is_demo = true,
  created_at = excluded.created_at;

insert into announcements (
  slug, title, excerpt, body, cover_url, is_pinned, is_published,
  publish_at, is_demo
) values
  ('season-4-recruitment-trials-open', 'Season 4 Recruitment Trials Now Open', 'Applications are open for Division 1 and Division 2 competitors ahead of the Autumn Clan League.', 'Black Mamba Clan is opening a limited trial window for disciplined eFootball Mobile players. Applicants will complete a three-match evaluation with our recruitment desk.', null, true, true, '2026-10-01T12:00:00Z', true),
  ('obsidian-mobile-invitational-recap', 'Champions: Obsidian Mobile Invitational', 'A 3–1 grand final victory seals our third major title and extends our unbeaten cup streak.', 'Led by ViperKane and ShadowNkosi, the first team closed out four knockout rounds without dropping a series.', null, false, true, '2026-08-26T15:00:00Z', true),
  ('viper-kane-named-gamer-of-the-month', 'ViperKane Named Gamer of the Month', '14 goals and 7 assists across official clan wars earn ViperKane this month''s spotlight.', 'Consistency in high-pressure tiebreakers set the tone for the entire roster throughout the month.', null, false, true, '2026-09-02T09:00:00Z', true),
  ('updated-clan-match-etiquette', 'Updated Clan Match & Scrim Etiquette', 'New lobby check-in windows and disconnect rules take effect for all official clan fixtures.', 'Players must check into match lobbies 15 minutes before kickoff and submit full-time score screenshots to operations.', null, false, true, '2026-07-14T11:00:00Z', true)
on conflict (slug) do update set
  title = excluded.title, excerpt = excluded.excerpt, body = excluded.body,
  cover_url = excluded.cover_url, is_pinned = excluded.is_pinned,
  is_published = true, publish_at = excluded.publish_at, is_demo = true;

insert into site_settings (key, value) values
  ('site', '{"clanName":"BLACK MAMBA CLAN","slogan":"STRIKE FIRST. STRIKE CLEAN.","motto":"Venomously Dominant","foundedYear":2023,"heroIntro":"An organized, competitive eFootball Mobile clan built on tactical discipline, individual mastery, and relentless execution.","aboutSummary":"Established in 2023, Black Mamba Clan brings together high-ranking mobile tacticians for clan wars, regional invitationals, and structured player development.","isDemo":true}'),
  ('social_links', '{"whatsapp":"https://whatsapp.com","discord":"https://discord.com","youtube":"https://youtube.com","tiktok":"https://tiktok.com","instagram":"https://instagram.com"}'),
  ('stats_overrides', '{"activeMembers":12,"totalAchievements":6,"tournamentsEntered":14,"wins":112,"matchesPlayed":142,"winRate":79,"isDemo":true}'),
  ('about', '{"status":"placeholder","isDemo":true,"page":{"eyebrow":"IDENTITY · EST. 2023","title":"About Black Mamba Clan","description":"Our origins, competitive philosophy, values, and organizational structure."},"placeholderLabel":"Placeholder copy · Demo content","sections":{"history":{"index":"01","eyebrow":"OUR STORY","title":"Our history"},"direction":{"index":"02","eyebrow":"DIRECTION","title":"Mission & vision"},"values":{"index":"03","eyebrow":"THE STANDARD","title":"Our values"},"organization":{"index":"04","eyebrow":"ORGANIZATION","title":"How the clan is organized"},"differentiators":{"index":"05","eyebrow":"OUR EDGE","title":"What makes us different"}},"history":[{"date":"2023","title":"A disciplined squad takes shape","description":"Black Mamba Clan begins with a small group of mobile competitors committed to improving together."},{"date":"2024","title":"First major silverware","description":"The squad turns its training standards into a first inter-clan tournament title."},{"date":"2025","title":"A stronger competitive structure","description":"Leadership, match-day operations, and player development become part of one shared standard."},{"date":"2026","title":"Competing on a wider stage","description":"The clan continues to test its tactics against regional and international competition."}],"origin":{"title":"Our origin","body":"Black Mamba Clan was formed to give ambitious eFootball Mobile players a focused place to compete, learn, and represent one another."},"purpose":{"title":"Our purpose","body":"We build a reliable team environment where preparation, accountability, and shared improvement matter as much as the result."},"mission":{"title":"Our mission","body":"Compete with discipline, develop every player, and make every match a reflection of the clan''s standard."},"vision":{"title":"Our vision","body":"Become a respected mobile esports organization known for consistent performance and a strong team culture."},"values":{"title":"Our values","items":[{"title":"Discipline","description":"Prepare with intent, respect the match rules, and stay composed under pressure."},{"title":"Accountability","description":"Own the result, communicate clearly, and follow through on team commitments."},{"title":"Brotherhood","description":"Share knowledge, support teammates, and make collective progress the priority."},{"title":"Respect","description":"Represent the clan with integrity in every lobby, scrim, and tournament."}]},"competitivePhilosophy":{"title":"Competitive philosophy","body":"Preparation creates options. We study opponents, agree on clear match plans, and adapt without losing our identity."},"culture":{"title":"Our culture","body":"Our culture pairs high standards with useful feedback: challenge the performance, support the player, and keep improving together."},"structure":{"title":"How the clan is organized","description":"A clear leadership group coordinates competitive direction, match operations, player development, and media."},"differentiators":{"title":"What makes us different","items":["A role-based leadership structure with clear responsibilities.","Consistent match preparation and reliable competitive operations.","A player-first approach to development, feedback, and recognition."]}}'),
  ('recruitment', '{"isPlaceholder":true,"isDemo":true,"requirements":["Be respectful to teammates, opponents, and staff.","Keep an active eFootball account and share accurate application details.","Be available for scheduled clan activities and trial evaluation."],"expectations":["Communicate clearly and respond to staff during the recruitment process.","Represent Black Mamba Clan with sportsmanship in and out of matches.","Take part in agreed practice sessions, fixtures, and tournaments."],"eligibilityChecklist":["I can communicate respectfully with the clan.","I can make time for scheduled activities.","I am ready to share my competitive profile for evaluation."]}')
on conflict (key) do update set value = excluded.value, updated_at = now();

commit;
