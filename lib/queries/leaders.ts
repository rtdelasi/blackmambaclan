import { cacheLife, cacheTag } from "next/cache";
import { DEMO_LEADERS } from "@/lib/demo/leaders";
import { PUBLIC_CACHE_TAGS } from "@/lib/queries/cacheTags";
import { selectDataSource, throwQueryError } from "@/lib/queries/dataSource";
import type { LeaderRecord } from "@/lib/queries/types";
import { createPublicClient } from "@/lib/supabase/server";
import type { TableRow } from "@/lib/supabase/types";

type PublicLeaderRow = Pick<
  TableRow<"leaders">,
  | "id"
  | "slug"
  | "alias"
  | "avatar_url"
  | "position"
  | "bio"
  | "responsibilities"
  | "experience"
  | "statement"
  | "member_id"
  | "sort_order"
  | "is_active"
  | "is_demo"
>;

const LEADER_PUBLIC_COLUMNS =
  "id,slug,alias,avatar_url,position,bio,responsibilities,experience,statement,member_id,sort_order,is_active,is_demo";

function mapLeader(row: PublicLeaderRow): LeaderRecord {
  return {
    id: row.id,
    slug: row.slug,
    alias: row.alias,
    avatarUrl: row.avatar_url,
    position: row.position,
    bio: row.bio,
    responsibilities: row.responsibilities,
    experience: row.experience,
    statement: row.statement,
    memberId: row.member_id,
    sortOrder: row.sort_order,
    isActive: row.is_active,
    isDemo: row.is_demo,
  };
}

async function getLeadersFromDatabase(): Promise<LeaderRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.leaders);

  const { data, error } = await createPublicClient()
    .from("leaders")
    .select(LEADER_PUBLIC_COLUMNS)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  throwQueryError(error, "fetch leaders");
  return (data ?? []).map(mapLeader);
}

export function getLeaders(): Promise<LeaderRecord[]> {
  return selectDataSource(
    () =>
      DEMO_LEADERS.filter((leader) => leader.isActive).sort(
        (a, b) => a.sortOrder - b.sortOrder,
      ),
    getLeadersFromDatabase,
  );
}

async function getLeaderBySlugFromDatabase(
  slug: string,
): Promise<LeaderRecord | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.leaders);

  const { data, error } = await createPublicClient()
    .from("leaders")
    .select(LEADER_PUBLIC_COLUMNS)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  throwQueryError(error, "fetch a leader by slug");
  return data ? mapLeader(data) : null;
}

export function getLeaderBySlug(
  slug: string,
): Promise<LeaderRecord | null> {
  return selectDataSource(
    () =>
      DEMO_LEADERS.find(
        (leader) => leader.isActive && leader.slug === slug,
      ) ?? null,
    () => getLeaderBySlugFromDatabase(slug),
  );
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

  const previous = index > 0 ? leaders[index - 1] : null;
  const next = index < leaders.length - 1 ? leaders[index + 1] : null;
  return {
    prev: previous ? { slug: previous.slug, alias: previous.alias } : null,
    next: next ? { slug: next.slug, alias: next.alias } : null,
  };
}
