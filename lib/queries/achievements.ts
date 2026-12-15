import { cacheLife, cacheTag } from "next/cache";
import {
  DEMO_ACHIEVEMENTS,
  DEMO_TOURNAMENTS,
} from "@/lib/demo/achievements";
import { DEMO_MEMBERS } from "@/lib/demo/members";
import { PUBLIC_CACHE_TAGS } from "@/lib/queries/cacheTags";
import { selectDataSource, throwQueryError } from "@/lib/queries/dataSource";
import type {
  AchievementCategory,
  AchievementMemberRecord,
  AchievementWithMembers,
  TournamentRecord,
} from "@/lib/queries/types";
import { createPublicClient } from "@/lib/supabase/server";
import type { TableRow } from "@/lib/supabase/types";

type PublicTournamentRow = Pick<
  TableRow<"tournaments">,
  | "id"
  | "slug"
  | "name"
  | "organizer"
  | "starts_on"
  | "ends_on"
  | "result"
  | "description"
  | "cover_url"
  | "is_published"
  | "is_demo"
>;
type PublicAchievementRow = Pick<
  TableRow<"achievements">,
  | "id"
  | "slug"
  | "title"
  | "description"
  | "achieved_on"
  | "category"
  | "tournament_id"
  | "image_url"
  | "is_featured"
  | "is_published"
  | "is_demo"
>;

export interface AchievementFilters {
  category?: AchievementCategory;
  year?: string;
  featured?: boolean;
}

const ACHIEVEMENT_PUBLIC_COLUMNS =
  "id,slug,title,description,achieved_on,category,tournament_id,image_url,is_featured,is_published,is_demo";
const TOURNAMENT_PUBLIC_COLUMNS =
  "id,slug,name,organizer,starts_on,ends_on,result,description,cover_url,is_published,is_demo";

function mapTournament(row: PublicTournamentRow): TournamentRecord {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    organizer: row.organizer,
    startsOn: row.starts_on,
    endsOn: row.ends_on,
    result: row.result,
    description: row.description,
    coverUrl: row.cover_url,
    isPublished: row.is_published,
    isDemo: row.is_demo,
  };
}

function isAchievementCategory(value: string): value is AchievementCategory {
  return (
    value === "clan" ||
    value === "individual" ||
    value === "milestone" ||
    value === "award"
  );
}

function mapAchievement(
  row: PublicAchievementRow,
  tournamentName: string | null,
  members: AchievementMemberRecord[],
): AchievementWithMembers {
  if (!isAchievementCategory(row.category)) {
    throw new Error(`Unsupported achievement category for "${row.slug}".`);
  }

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    achievedOn: row.achieved_on,
    category: row.category,
    tournamentId: row.tournament_id,
    tournamentName,
    imageUrl: row.image_url,
    isFeatured: row.is_featured,
    isPublished: row.is_published,
    memberSlugs: members.map((member) => member.slug),
    members,
    isDemo: row.is_demo,
  };
}

function getDemoAchievementWithMembers(
  achievement: (typeof DEMO_ACHIEVEMENTS)[number],
): AchievementWithMembers {
  const members: AchievementMemberRecord[] = achievement.memberSlugs.flatMap(
    (slug) => {
      const member = DEMO_MEMBERS.find((item) => item.slug === slug);
      return member
        ? [
            {
              id: member.id,
              slug: member.slug,
              username: member.username,
              avatarUrl: member.avatarUrl,
            },
          ]
        : [];
    },
  );
  return { ...achievement, members };
}

function getDemoAchievements(filters: AchievementFilters) {
  let items = DEMO_ACHIEVEMENTS.filter((achievement) => achievement.isPublished);

  if (filters.category) {
    items = items.filter(
      (achievement) => achievement.category === filters.category,
    );
  }
  if (filters.year) {
    items = items.filter((achievement) =>
      achievement.achievedOn?.startsWith(filters.year ?? ""),
    );
  }
  if (filters.featured) {
    items = items.filter((achievement) => achievement.isFeatured);
  }

  return [...items]
    .sort((a, b) => (b.achievedOn ?? "").localeCompare(a.achievedOn ?? ""))
    .map(getDemoAchievementWithMembers);
}

async function getAchievementsFromDatabase(
  filters: AchievementFilters,
): Promise<AchievementWithMembers[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(
    PUBLIC_CACHE_TAGS.achievements,
    PUBLIC_CACHE_TAGS.members,
    PUBLIC_CACHE_TAGS.tournaments,
  );

  if (filters.year && !/^\d{4}$/.test(filters.year)) return [];

  const client = createPublicClient();
  let request = client
    .from("achievements")
    .select(ACHIEVEMENT_PUBLIC_COLUMNS)
    .eq("is_published", true)
    .order("achieved_on", { ascending: false, nullsFirst: false });

  if (filters.category) request = request.eq("category", filters.category);
  if (filters.featured) request = request.eq("is_featured", true);
  if (filters.year) {
    const nextYear = String(Number(filters.year) + 1);
    request = request
      .gte("achieved_on", `${filters.year}-01-01`)
      .lt("achieved_on", `${nextYear}-01-01`);
  }

  const { data, error } = await request;
  throwQueryError(error, "fetch achievements");
  const rows = data ?? [];
  if (rows.length === 0) return [];

  const achievementIds = rows.map((row) => row.id);
  const memberLinksResult = await client
    .from("member_achievements")
    .select("achievement_id,member_id")
    .in("achievement_id", achievementIds);
  throwQueryError(memberLinksResult.error, "fetch achievement member links");

  const linkedMemberIds = Array.from(
    new Set((memberLinksResult.data ?? []).map((link) => link.member_id)),
  );
  const membersResult =
    linkedMemberIds.length > 0
      ? await client
          .from("members")
          .select("id,slug,username,avatar_url,sort_order")
          .in("id", linkedMemberIds)
      : { data: [], error: null };
  throwQueryError(membersResult.error, "fetch achievement members");

  const tournaments = await getTournaments();
  const memberById = new Map(
    (membersResult.data ?? []).map((member) => [
      member.id,
      {
        id: member.id,
        slug: member.slug,
        username: member.username,
        avatarUrl: member.avatar_url,
        sortOrder: member.sort_order,
      },
    ]),
  );
  const tournamentById = new Map(
    tournaments.map((tournament) => [tournament.id, tournament]),
  );
  const linksByAchievement = new Map<string, string[]>();
  for (const link of memberLinksResult.data ?? []) {
    const linkedMemberIdsForAchievement =
      linksByAchievement.get(link.achievement_id) ?? [];
    linkedMemberIdsForAchievement.push(link.member_id);
    linksByAchievement.set(link.achievement_id, linkedMemberIdsForAchievement);
  }

  return rows.map((row) => {
    const linkedMembers = (linksByAchievement.get(row.id) ?? [])
      .flatMap((memberId) => {
        const member = memberById.get(memberId);
        return member
          ? [
              {
                id: member.id,
                slug: member.slug,
                username: member.username,
                avatarUrl: member.avatarUrl,
                sortOrder: member.sortOrder,
              },
            ]
          : [];
      })
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((member) => ({
        id: member.id,
        slug: member.slug,
        username: member.username,
        avatarUrl: member.avatarUrl,
      }));

    return mapAchievement(
      row,
      row.tournament_id
        ? (tournamentById.get(row.tournament_id)?.name ?? null)
        : null,
      linkedMembers,
    );
  });
}

export function getAchievements(
  filters: AchievementFilters = {},
): Promise<AchievementWithMembers[]> {
  return selectDataSource(
    () => getDemoAchievements(filters),
    () => getAchievementsFromDatabase(filters),
  );
}

async function getTournamentsFromDatabase(): Promise<TournamentRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.tournaments);

  const { data, error } = await createPublicClient()
    .from("tournaments")
    .select(TOURNAMENT_PUBLIC_COLUMNS)
    .eq("is_published", true)
    .order("ends_on", { ascending: false, nullsFirst: false });
  throwQueryError(error, "fetch tournaments");
  return (data ?? []).map(mapTournament);
}

export function getTournaments(): Promise<TournamentRecord[]> {
  return selectDataSource(
    () =>
      DEMO_TOURNAMENTS.filter((tournament) => tournament.isPublished).sort(
        (a, b) => (b.endsOn ?? "").localeCompare(a.endsOn ?? ""),
      ),
    getTournamentsFromDatabase,
  );
}

export async function getAchievementSlugs(): Promise<string[]> {
  const achievements = await getAchievements();
  return achievements.map((achievement) => achievement.slug);
}

export async function getTournamentSlugs(): Promise<string[]> {
  const tournaments = await getTournaments();
  return tournaments.map((tournament) => tournament.slug);
}

export async function getAchievementBySlug(
  slug: string,
): Promise<AchievementWithMembers | null> {
  const achievements = await getAchievements();
  return achievements.find((achievement) => achievement.slug === slug) ?? null;
}

export async function getTournamentBySlug(
  slug: string,
): Promise<TournamentRecord | null> {
  const tournaments = await getTournaments();
  return tournaments.find((tournament) => tournament.slug === slug) ?? null;
}

export async function getMilestonesTimeline(): Promise<
  AchievementWithMembers[]
> {
  const milestones = await getAchievements({ category: "milestone" });
  return milestones.sort((a, b) =>
    (a.achievedOn ?? "").localeCompare(b.achievedOn ?? ""),
  );
}
