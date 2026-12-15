import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const require = createRequire(import.meta.url);
const ts = require("typescript");
const demoDirectory = resolve(process.cwd(), "lib", "demo");

async function loadDemoExport(fileName, exportName) {
  const filePath = resolve(demoDirectory, fileName);
  const source = await readFile(filePath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const loadedModule = { exports: {} };
  new Function("exports", "require", "module", outputText)(
    loadedModule.exports,
    require,
    loadedModule,
  );
  if (!(exportName in loadedModule.exports)) {
    throw new Error(`Missing ${exportName} in ${fileName}.`);
  }
  return loadedModule.exports[exportName];
}

function assertQuerySucceeded(error, operation) {
  if (!error) return;
  console.error("Demo seed operation failed.", {
    operation,
    code: error.code,
  });
  throw new Error(`Could not ${operation}.`);
}

function mediaDatabaseId(id) {
  const suffix = Number(id.match(/\d+$/)?.[0]);
  if (!Number.isInteger(suffix)) {
    throw new Error(`Unexpected demo media identifier: ${id}`);
  }
  return `00000000-0000-4000-8000-${String(suffix + 100).padStart(12, "0")}`;
}

const [
  members,
  leaders,
  achievements,
  tournaments,
  media,
  announcements,
  siteSettings,
  clanStats,
  aboutContent,
  recruitmentContent,
] = await Promise.all([
  loadDemoExport("members.ts", "DEMO_MEMBERS"),
  loadDemoExport("leaders.ts", "DEMO_LEADERS"),
  loadDemoExport("achievements.ts", "DEMO_ACHIEVEMENTS"),
  loadDemoExport("achievements.ts", "DEMO_TOURNAMENTS"),
  loadDemoExport("media.ts", "DEMO_MEDIA"),
  loadDemoExport("news.ts", "DEMO_ANNOUNCEMENTS"),
  loadDemoExport("site.ts", "DEMO_SITE_SETTINGS"),
  loadDemoExport("site.ts", "DEMO_CLAN_STATS"),
  loadDemoExport("about.ts", "DEMO_ABOUT_CONTENT"),
  loadDemoExport("recruitment.ts", "recruitmentContent"),
]);

if (process.argv.includes("--dry-run")) {
  console.log("Demo seed sources loaded.", {
    members: members.length,
    leaders: leaders.length,
    tournaments: tournaments.length,
    achievements: achievements.length,
    media: media.length,
    announcements: announcements.length,
  });
  process.exit(0);
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !serviceRoleKey) {
  throw new Error(
    "Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before seeding.",
  );
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const memberRows = members.map((member) => ({
  slug: member.slug,
  username: member.username,
  avatar_url: member.avatarUrl,
  clan_role: member.clanRole,
  bio: member.bio,
  playstyle: member.playstyle,
  favorite_formation: member.favoriteFormation,
  efootball_id: member.efootballId,
  show_game_id: member.showGameId,
  device: member.device,
  team_strength: member.teamStrength,
  division: member.division,
  social_links: member.socialLinks,
  status: member.status,
  is_featured: member.isFeatured,
  is_verified: member.isVerified,
  is_gamer_of_month: member.isGamerOfMonth,
  joined_at: member.joinedAt,
  sort_order: member.sortOrder,
  is_demo: true,
}));
const { data: seededMembers, error: membersError } = await supabase
  .from("members")
  .upsert(memberRows, { onConflict: "slug" })
  .select("id,slug");
assertQuerySucceeded(membersError, "upsert demo members");
const memberIds = new Map(seededMembers.map((member) => [member.slug, member.id]));

const tournamentRows = tournaments.map((tournament) => ({
  slug: tournament.slug,
  name: tournament.name,
  organizer: tournament.organizer,
  starts_on: tournament.startsOn,
  ends_on: tournament.endsOn,
  result: tournament.result,
  description: tournament.description,
  cover_url: tournament.coverUrl,
  is_published: tournament.isPublished,
  is_demo: true,
}));
const { data: seededTournaments, error: tournamentsError } = await supabase
  .from("tournaments")
  .upsert(tournamentRows, { onConflict: "slug" })
  .select("id,slug");
assertQuerySucceeded(tournamentsError, "upsert demo tournaments");
const tournamentIds = new Map(
  seededTournaments.map((tournament) => [tournament.slug, tournament.id]),
);

const leaderRows = leaders.map((leader) => {
  const member = members.find((item) => item.id === leader.memberId);
  return {
    slug: leader.slug,
    alias: leader.alias,
    avatar_url: leader.avatarUrl,
    position: leader.position,
    bio: leader.bio,
    responsibilities: leader.responsibilities,
    experience: leader.experience,
    statement: leader.statement,
    member_id: member ? memberIds.get(member.slug) : null,
    sort_order: leader.sortOrder,
    is_active: leader.isActive,
    is_demo: true,
  };
});
const { error: leadersError } = await supabase
  .from("leaders")
  .upsert(leaderRows, { onConflict: "slug" });
assertQuerySucceeded(leadersError, "upsert demo leaders");

const achievementRows = achievements.map((achievement) => ({
  slug: achievement.slug,
  title: achievement.title,
  description: achievement.description,
  achieved_on: achievement.achievedOn,
  category: achievement.category,
  tournament_id: achievement.tournamentId
    ? tournamentIds.get(
        tournaments.find(
          (tournament) => tournament.id === achievement.tournamentId,
        )?.slug,
      )
    : null,
  image_url: achievement.imageUrl,
  is_featured: achievement.isFeatured,
  is_published: achievement.isPublished,
  is_demo: true,
}));
const { data: seededAchievements, error: achievementsError } = await supabase
  .from("achievements")
  .upsert(achievementRows, { onConflict: "slug" })
  .select("id,slug");
assertQuerySucceeded(achievementsError, "upsert demo achievements");
const achievementIds = new Map(
  seededAchievements.map((achievement) => [achievement.slug, achievement.id]),
);

const achievementLinks = achievements.flatMap((achievement) =>
  achievement.memberSlugs.flatMap((memberSlug) => {
    const memberId = memberIds.get(memberSlug);
    const achievementId = achievementIds.get(achievement.slug);
    return memberId && achievementId
      ? [{ member_id: memberId, achievement_id: achievementId }]
      : [];
  }),
);
const { error: linksError } = await supabase
  .from("member_achievements")
  .upsert(achievementLinks, { onConflict: "member_id,achievement_id" });
assertQuerySucceeded(linksError, "upsert demo achievement links");

const mediaRows = media.map((item) => ({
  id: mediaDatabaseId(item.id),
  kind: item.kind,
  title: item.title,
  caption: item.caption,
  url: item.url,
  thumbnail_url: item.thumbnailUrl,
  tournament_id: item.tournamentId
    ? tournamentIds.get(
        tournaments.find((tournament) => tournament.id === item.tournamentId)
          ?.slug,
      )
    : null,
  member_id: item.memberId
    ? memberIds.get(members.find((member) => member.id === item.memberId)?.slug)
    : null,
  tags: item.tags,
  is_published: item.isPublished,
  is_demo: true,
  created_at: item.createdAt,
}));
const { error: mediaError } = await supabase
  .from("media")
  .upsert(mediaRows, { onConflict: "id" });
assertQuerySucceeded(mediaError, "upsert demo media");

const announcementRows = announcements.map((announcement) => ({
  slug: announcement.slug,
  title: announcement.title,
  excerpt: announcement.excerpt,
  body: announcement.body,
  cover_url: announcement.coverUrl,
  is_pinned: announcement.isPinned,
  is_published: announcement.isPublished,
  publish_at: announcement.publishAt,
  created_at: announcement.createdAt,
  is_demo: true,
}));
const { error: announcementsError } = await supabase
  .from("announcements")
  .upsert(announcementRows, { onConflict: "slug" });
assertQuerySucceeded(announcementsError, "upsert demo announcements");

const settingsRows = [
  { key: "site", value: { ...siteSettings, isDemo: true } },
  { key: "social_links", value: siteSettings.socialLinks },
  { key: "stats_overrides", value: { ...clanStats, isDemo: true } },
  { key: "about", value: aboutContent },
  { key: "recruitment", value: recruitmentContent },
];
const { error: settingsError } = await supabase
  .from("site_settings")
  .upsert(settingsRows, { onConflict: "key" });
assertQuerySucceeded(settingsError, "upsert demo site settings");

console.log("Demo data seeded successfully.");
