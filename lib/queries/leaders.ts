import { DEMO_LEADERS } from "@/lib/demo/leaders";
import type { LeaderRecord } from "@/lib/queries/types";

export async function getLeaders(): Promise<LeaderRecord[]> {
  return DEMO_LEADERS.filter((l) => l.isActive).sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
}

export async function getLeaderBySlug(
  slug: string,
): Promise<LeaderRecord | null> {
  return DEMO_LEADERS.find((l) => l.isActive && l.slug === slug) ?? null;
}

export async function getLeaderSlugs(): Promise<string[]> {
  const leaders = await getLeaders();
  return leaders.map((leader) => leader.slug);
}

export async function getAdjacentLeaders(slug: string): Promise<{
  prev: Pick<LeaderRecord, "slug" | "alias"> | null;
  next: Pick<LeaderRecord, "slug" | "alias"> | null;
}> {
  const leaders = await getLeaders();
  const index = leaders.findIndex((leader) => leader.slug === slug);
  if (index === -1) return { prev: null, next: null };

  const prev = index > 0 ? leaders[index - 1] : null;
  const next = index < leaders.length - 1 ? leaders[index + 1] : null;

  return {
    prev: prev ? { slug: prev.slug, alias: prev.alias } : null,
    next: next ? { slug: next.slug, alias: next.alias } : null,
  };
}
