import {
  DEMO_ACHIEVEMENTS,
  DEMO_TOURNAMENTS,
} from "@/lib/demo/achievements";
import type {
  AchievementCategory,
  AchievementRecord,
  TournamentRecord,
} from "@/lib/queries/types";

export interface AchievementFilters {
  category?: AchievementCategory;
  year?: string;
  featured?: boolean;
}

export async function getAchievements(
  filters: AchievementFilters = {},
): Promise<AchievementRecord[]> {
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

  return [...items].sort((a, b) =>
    (b.achievedOn ?? "").localeCompare(a.achievedOn ?? ""),
  );
}

export async function getAchievementBySlug(
  slug: string,
): Promise<AchievementRecord | null> {
  return (
    DEMO_ACHIEVEMENTS.find((a) => a.isPublished && a.slug === slug) ?? null
  );
}

export async function getTournaments(): Promise<TournamentRecord[]> {
  return DEMO_TOURNAMENTS.filter((t) => t.isPublished).sort((a, b) =>
    (b.endsOn ?? "").localeCompare(a.endsOn ?? ""),
  );
}

export async function getTournamentBySlug(
  slug: string,
): Promise<TournamentRecord | null> {
  return (
    DEMO_TOURNAMENTS.find((t) => t.isPublished && t.slug === slug) ?? null
  );
}
