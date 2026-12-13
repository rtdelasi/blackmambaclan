import {
  DEMO_ACHIEVEMENTS,
  DEMO_TOURNAMENTS,
} from "@/lib/demo/achievements";
import { DEMO_MEMBERS } from "@/lib/demo/members";
import type {
  AchievementCategory,
  AchievementMemberRecord,
  AchievementWithMembers,
  TournamentRecord,
} from "@/lib/queries/types";

export interface AchievementFilters {
  category?: AchievementCategory;
  year?: string;
  featured?: boolean;
}

function includeLinkedMembers(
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

export async function getAchievements(
  filters: AchievementFilters = {},
): Promise<AchievementWithMembers[]> {
  let items = DEMO_ACHIEVEMENTS.filter((a) => a.isPublished);

  if (filters.category) {
    items = items.filter((a) => a.category === filters.category);
  }
  if (filters.year) {
    items = items.filter((a) => a.achievedOn?.startsWith(filters.year ?? ""));
  }
  if (filters.featured) {
    items = items.filter((a) => a.isFeatured);
  }

  return [...items]
    .sort((a, b) => (b.achievedOn ?? "").localeCompare(a.achievedOn ?? ""))
    .map(includeLinkedMembers);
}

export async function getAchievementBySlug(
  slug: string,
): Promise<AchievementWithMembers | null> {
  const achievement = DEMO_ACHIEVEMENTS.find(
    (item) => item.isPublished && item.slug === slug,
  );
  return achievement ? includeLinkedMembers(achievement) : null;
}

export async function getTournaments(): Promise<TournamentRecord[]> {
  return DEMO_TOURNAMENTS.filter((t) => t.isPublished).sort((a, b) =>
    (b.endsOn ?? "").localeCompare(a.endsOn ?? ""),
  );
}

export async function getAchievementSlugs(): Promise<string[]> {
  return DEMO_ACHIEVEMENTS.filter((achievement) => achievement.isPublished).map(
    (achievement) => achievement.slug,
  );
}

export async function getTournamentSlugs(): Promise<string[]> {
  const tournaments = await getTournaments();
  return tournaments.map((tournament) => tournament.slug);
}

export async function getTournamentBySlug(
  slug: string,
): Promise<TournamentRecord | null> {
  return (
    DEMO_TOURNAMENTS.find((t) => t.isPublished && t.slug === slug) ?? null
  );
}

export async function getMilestonesTimeline(): Promise<
  AchievementWithMembers[]
> {
  const milestones = await getAchievements({ category: "milestone" });
  return milestones.sort((a, b) =>
    (a.achievedOn ?? "").localeCompare(b.achievedOn ?? ""),
  );
}
