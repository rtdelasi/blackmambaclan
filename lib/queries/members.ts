import { DEMO_MEMBERS } from "@/lib/demo/members";
import type {
  MemberRecord,
  MemberStatus,
  Playstyle,
} from "@/lib/queries/types";

export interface MemberFilters {
  search?: string;
  role?: string;
  playstyle?: Playstyle;
  status?: MemberStatus;
  featuredOnly?: boolean;
  sort?: "featured" | "name" | "joined";
  page?: number;
  pageSize?: number;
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

  let items = DEMO_MEMBERS.filter((m) => m.status === status);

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
  if (search) {
    const q = search.trim().toLowerCase();
    items = items.filter(
      (m) =>
        m.username.toLowerCase().includes(q) ||
        (m.clanRole?.toLowerCase().includes(q) ?? false),
    );
  }

  items = [...items].sort((a, b) => {
    if (sort === "name") return a.username.localeCompare(b.username);
    if (sort === "joined") {
      return (b.joinedAt ?? "").localeCompare(a.joinedAt ?? "");
    }
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    return a.sortOrder - b.sortOrder;
  });

  const total = items.length;
  const start = (Math.max(1, page) - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total,
  };
}

export async function getFeaturedMembers(): Promise<MemberRecord[]> {
  return DEMO_MEMBERS.filter(
    (m) => m.status === "active" && m.isFeatured,
  ).sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getMemberBySlug(
  slug: string,
): Promise<MemberRecord | null> {
  return (
    DEMO_MEMBERS.find((m) => m.status === "active" && m.slug === slug) ?? null
  );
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
