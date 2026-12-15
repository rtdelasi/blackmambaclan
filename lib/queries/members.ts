import { cacheLife, cacheTag } from "next/cache";
import { DEMO_MEMBERS } from "@/lib/demo/members";
import { PUBLIC_CACHE_TAGS } from "@/lib/queries/cacheTags";
import { selectDataSource, throwQueryError } from "@/lib/queries/dataSource";
import { getAchievements } from "@/lib/queries/achievements";
import type {
  AchievementRecord,
  MemberRecord,
  MemberStatus,
  Playstyle,
  SocialLinks,
} from "@/lib/queries/types";
import { createPublicClient } from "@/lib/supabase/server";
import type { TableRow } from "@/lib/supabase/types";

type PublicMemberRow = Pick<
  TableRow<"members">,
  | "id"
  | "slug"
  | "username"
  | "avatar_url"
  | "clan_role"
  | "bio"
  | "playstyle"
  | "favorite_formation"
  | "efootball_id"
  | "show_game_id"
  | "device"
  | "team_strength"
  | "division"
  | "social_links"
  | "status"
  | "is_featured"
  | "is_verified"
  | "is_gamer_of_month"
  | "joined_at"
  | "sort_order"
  | "is_demo"
>;

export const MEMBER_PUBLIC_COLUMNS =
  "id,slug,username,avatar_url,clan_role,bio,playstyle,favorite_formation,efootball_id,show_game_id,device,team_strength,division,social_links,status,is_featured,is_verified,is_gamer_of_month,joined_at,sort_order,is_demo";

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

function mapSocialLinks(value: unknown): SocialLinks {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return {};
  }

  const links: SocialLinks = {};
  for (const key of [
    "instagram",
    "tiktok",
    "youtube",
    "whatsapp",
    "discord",
  ] as const) {
    const link = (value as Record<string, unknown>)[key];
    if (typeof link === "string") links[key] = link;
  }
  return links;
}

function mapMember(row: PublicMemberRow): MemberRecord {
  return {
    id: row.id,
    slug: row.slug,
    username: row.username,
    avatarUrl: row.avatar_url,
    clanRole: row.clan_role,
    bio: row.bio,
    playstyle: row.playstyle,
    favoriteFormation: row.favorite_formation,
    efootballId: row.show_game_id ? row.efootball_id : null,
    showGameId: row.show_game_id,
    device: row.device,
    teamStrength: row.team_strength,
    division: row.division,
    socialLinks: mapSocialLinks(row.social_links),
    status: row.status,
    isFeatured: row.is_featured,
    isVerified: row.is_verified,
    isGamerOfMonth: row.is_gamer_of_month,
    joinedAt: row.joined_at,
    sortOrder: row.sort_order,
    isDemo: row.is_demo,
  };
}

function sanitizePublicMember(member: MemberRecord): MemberRecord {
  return {
    ...member,
    efootballId: member.showGameId ? member.efootballId : null,
  };
}

function getDemoMembers(filters: MemberFilters) {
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
      : DEMO_MEMBERS.filter((member) => member.status === status);

  if (featuredOnly) {
    items = items.filter((member) => member.isFeatured);
  }
  if (role) {
    items = items.filter(
      (member) => member.clanRole?.toLowerCase() === role.toLowerCase(),
    );
  }
  if (playstyle) {
    items = items.filter((member) => member.playstyle === playstyle);
  }
  if (query) {
    items = items.filter((member) =>
      member.username.toLocaleLowerCase().includes(query),
    );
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

async function getMembersFromDatabase(
  filters: MemberFilters,
): Promise<{ items: MemberRecord[]; total: number }> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.members);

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
  const client = createPublicClient();
  let request = client
    .from("members")
    .select(MEMBER_PUBLIC_COLUMNS, { count: "exact" });

  if (status !== "all") request = request.eq("status", status);
  if (featuredOnly) request = request.eq("is_featured", true);
  if (role) request = request.ilike("clan_role", role);
  if (playstyle) request = request.eq("playstyle", playstyle);

  const normalizedSearch = search?.trim();
  if (normalizedSearch) {
    const escapedSearch = normalizedSearch.replace(/[\\%_]/g, "\\$&");
    request = request.ilike("username", `%${escapedSearch}%`);
  }

  if (sort === "name") {
    request = request
      .order("username", { ascending: true })
      .order("sort_order", { ascending: true });
  } else if (sort === "joined") {
    request = request
      .order("joined_at", { ascending: false, nullsFirst: false })
      .order("sort_order", { ascending: true });
  } else {
    request = request
      .order("is_featured", { ascending: false })
      .order("sort_order", { ascending: true });
  }

  const { data, error, count } = await request;
  throwQueryError(error, "fetch members");
  const items = (data ?? []).map(mapMember);
  const total = count ?? items.length;
  const safePageSize = Number.isFinite(pageSize)
    ? Math.max(1, Math.floor(pageSize))
    : 12;
  const pageCount = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Number.isFinite(page)
    ? Math.min(Math.max(1, Math.floor(page)), pageCount)
    : 1;
  const start = (safePage - 1) * safePageSize;

  return { items: items.slice(start, start + safePageSize), total };
}

export function getMembers(
  filters: MemberFilters = {},
): Promise<{ items: MemberRecord[]; total: number }> {
  return selectDataSource(
    () => getDemoMembers(filters),
    () => getMembersFromDatabase(filters),
  );
}

async function getFeaturedMembersFromDatabase(): Promise<MemberRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.members);

  const { data, error } = await createPublicClient()
    .from("members")
    .select(MEMBER_PUBLIC_COLUMNS)
    .eq("status", "active")
    .eq("is_featured", true)
    .order("sort_order", { ascending: true });
  throwQueryError(error, "fetch featured members");
  return (data ?? []).map(mapMember);
}

export function getFeaturedMembers(): Promise<MemberRecord[]> {
  return selectDataSource(
    () =>
      DEMO_MEMBERS.filter(
        (member) => member.status === "active" && member.isFeatured,
      )
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map(sanitizePublicMember),
    getFeaturedMembersFromDatabase,
  );
}

async function getMemberBySlugFromDatabase(
  slug: string,
): Promise<MemberRecord | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.members);

  const { data, error } = await createPublicClient()
    .from("members")
    .select(MEMBER_PUBLIC_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();
  throwQueryError(error, "fetch a member by slug");
  return data ? mapMember(data) : null;
}

export function getMemberBySlug(
  slug: string,
): Promise<MemberRecord | null> {
  return selectDataSource(
    () => {
      const found = DEMO_MEMBERS.find((member) => member.slug === slug);
      return found ? sanitizePublicMember(found) : null;
    },
    () => getMemberBySlugFromDatabase(slug),
  );
}

async function getMemberByIdFromDatabase(
  id: string,
): Promise<MemberRecord | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.members);

  const { data, error } = await createPublicClient()
    .from("members")
    .select(MEMBER_PUBLIC_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  throwQueryError(error, "fetch a member by id");
  return data ? mapMember(data) : null;
}

export function getMemberById(id: string): Promise<MemberRecord | null> {
  return selectDataSource(
    () => {
      const found = DEMO_MEMBERS.find((member) => member.id === id);
      return found ? sanitizePublicMember(found) : null;
    },
    () => getMemberByIdFromDatabase(id),
  );
}

export async function getMemberSlugs(): Promise<string[]> {
  const { items } = await getMembers({ status: "active", pageSize: 10_000 });
  return items.map((member) => member.slug);
}

export async function getAdjacentMembers(slug: string): Promise<{
  prev: Pick<MemberRecord, "slug" | "username"> | null;
  next: Pick<MemberRecord, "slug" | "username"> | null;
}> {
  const { items } = await getMembers({ status: "active", pageSize: 10_000 });
  const active = [...items].sort((a, b) => a.sortOrder - b.sortOrder);
  const index = active.findIndex((member) => member.slug === slug);
  if (index === -1) return { prev: null, next: null };
  const previous = index > 0 ? active[index - 1] : null;
  const next = index < active.length - 1 ? active[index + 1] : null;
  return {
    prev: previous
      ? { slug: previous.slug, username: previous.username }
      : null,
    next: next ? { slug: next.slug, username: next.username } : null,
  };
}

async function getMemberRolesFromDatabase(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.members);

  const { data, error } = await createPublicClient()
    .from("members")
    .select("clan_role")
    .not("clan_role", "is", null);
  throwQueryError(error, "fetch member roles");
  return Array.from(
    new Set((data ?? []).flatMap((member) => member.clan_role ?? [])),
  ).sort((a, b) => a.localeCompare(b));
}

export function getMemberRoles(): Promise<string[]> {
  return selectDataSource(
    () => {
      const roles = new Set<string>();
      for (const member of DEMO_MEMBERS) {
        if (member.clanRole) roles.add(member.clanRole);
      }
      return Array.from(roles).sort((a, b) => a.localeCompare(b));
    },
    getMemberRolesFromDatabase,
  );
}

export async function getMemberAchievements(
  slug: string,
): Promise<AchievementRecord[]> {
  const achievements = await getAchievements();
  return achievements
    .filter((achievement) => achievement.memberSlugs.includes(slug))
    .map((achievement) => {
      const { members, ...record } = achievement;
      void members;
      return record;
    })
    .sort((a, b) => (b.achievedOn ?? "").localeCompare(a.achievedOn ?? ""));
}
