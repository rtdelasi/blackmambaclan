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
