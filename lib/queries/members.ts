import { DEMO_ACHIEVEMENTS } from "@/lib/demo/achievements";
import { DEMO_MEMBERS } from "@/lib/demo/members";
import type {
  AchievementRecord,
  MemberRecord,
  MemberStatus,
  Playstyle,
} from "@/lib/queries/types";

export const MEMBER_PUBLIC_COLUMNS = [
  "id",
  "slug",
  "username",
  "avatar_url",
  "clan_role",
  "bio",
  "playstyle",
  "favorite_formation",
  "efootball_id",
  "show_game_id",
  "device",
  "team_strength",
  "division",
  "social_links",
  "status",
  "is_featured",
  "is_verified",
  "is_gamer_of_month",
  "joined_at",
  "sort_order",
  "is_demo",
] as const;

export interface MemberFilters {
  search?: string;
  role?: string;
  playstyle?: Playstyle;
  status?: MemberStatus | "all";
  featuredOnly?: boolean;
  sort?: "featured" | "name" | "joined";
  page?: number;
  pageSize?: number;
}

function sanitizePublicMember(member: MemberRecord): MemberRecord {
  return {
    ...member,
    efootballId: member.showGameId ? member.efootballId : null,
  };
}

export async function getMembers(
  filters: MemberFilters = {},
): Promise<{ items: MemberRecord[]; total: number }> {
  const {
    search,
    role,
    playstyle,
    status = "active",
    featuredOnly = false,
    sort = "featured",
    page = 1,
    pageSize = 12,
  } = filters;
  const query = search?.trim().toLocaleLowerCase();

  let items =
    status === "all"
      ? [...DEMO_MEMBERS]
      : DEMO_MEMBERS.filter((m) => m.status === status);

  if (featuredOnly) {
    items = items.filter((m) => m.isFeatured);
  }
  if (role) {
    items = items.filter(
      (m) => m.clanRole?.toLowerCase() === role.toLowerCase(),
    );
  }
  if (playstyle) {
    items = items.filter((m) => m.playstyle === playstyle);
  }
  if (query) {
    items = items.filter((m) => m.username.toLocaleLowerCase().includes(query));
  }

  items = [...items].sort((a, b) => {
    if (sort === "name") {
      return a.username.localeCompare(b.username, undefined, {
        sensitivity: "base",
      });
    }
    if (sort === "joined") {
      return (b.joinedAt ?? "").localeCompare(a.joinedAt ?? "");
    }
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    return a.sortOrder - b.sortOrder;
  });

  const total = items.length;
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const pageCount = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.min(Math.max(1, Math.floor(page)), pageCount);
  const start = (safePage - 1) * safePageSize;
  return {
    items: items.slice(start, start + safePageSize).map(sanitizePublicMember),
    total,
  };
}

export async function getFeaturedMembers(): Promise<MemberRecord[]> {
  return DEMO_MEMBERS.filter((m) => m.status === "active" && m.isFeatured)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(sanitizePublicMember);
}

export async function getMemberBySlug(
  slug: string,
): Promise<MemberRecord | null> {
  const found = DEMO_MEMBERS.find((m) => m.slug === slug);
  return found ? sanitizePublicMember(found) : null;
}

export async function getMemberById(id: string): Promise<MemberRecord | null> {
  const found = DEMO_MEMBERS.find((member) => member.id === id);
  return found ? sanitizePublicMember(found) : null;
}

export async function getMemberSlugs(): Promise<string[]> {
  return DEMO_MEMBERS.map((member) => member.slug);
}

export async function getAdjacentMembers(slug: string): Promise<{
  prev: Pick<MemberRecord, "slug" | "username"> | null;
  next: Pick<MemberRecord, "slug" | "username"> | null;
}> {
  const active = DEMO_MEMBERS.filter((m) => m.status === "active").sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
  const idx = active.findIndex((m) => m.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  const prev = idx > 0 ? active[idx - 1] : null;
  const next = idx < active.length - 1 ? active[idx + 1] : null;
  return {
    prev: prev ? { slug: prev.slug, username: prev.username } : null,
    next: next ? { slug: next.slug, username: next.username } : null,
  };
}

export async function getMemberRoles(): Promise<string[]> {
  const roles = new Set<string>();
  for (const m of DEMO_MEMBERS) {
    if (m.clanRole) roles.add(m.clanRole);
  }
  return Array.from(roles).sort((a, b) => a.localeCompare(b));
}

export async function getMemberAchievements(
  slug: string,
): Promise<AchievementRecord[]> {
  return DEMO_ACHIEVEMENTS.filter(
    (a) => a.isPublished && a.memberSlugs.includes(slug),
  ).sort((a, b) => (b.achievedOn ?? "").localeCompare(a.achievedOn ?? ""));
}
