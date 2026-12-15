import { cacheLife, cacheTag } from "next/cache";
import { DEMO_TOURNAMENTS } from "@/lib/demo/achievements";
import { DEMO_MEDIA } from "@/lib/demo/media";
import { DEMO_MEMBERS } from "@/lib/demo/members";
import { PUBLIC_CACHE_TAGS } from "@/lib/queries/cacheTags";
import { selectDataSource, throwQueryError } from "@/lib/queries/dataSource";
import { getMembers } from "@/lib/queries/members";
import { getTournaments } from "@/lib/queries/achievements";
import type {
  MediaKind,
  MediaRecord,
  MemberRecord,
  TournamentRecord,
} from "@/lib/queries/types";
import { createPublicClient } from "@/lib/supabase/server";
import type { TableRow } from "@/lib/supabase/types";
import { getMediaEmbedUrl } from "@/lib/validation/media";

export const MEDIA_PUBLIC_COLUMNS =
  "id,kind,title,caption,url,thumbnail_url,tournament_id,member_id,tags,is_published,is_demo,created_at";

export interface MediaFilters {
  kind?: MediaKind;
  tournamentId?: string;
  memberId?: string;
  tag?: string;
  page?: number;
  pageSize?: number;
}

function mapMedia(row: TableRow<"media">): MediaRecord {
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    caption: row.caption,
    url: row.url,
    thumbnailUrl: row.thumbnail_url,
    tournamentId: row.tournament_id,
    memberId: row.member_id,
    tags: row.tags,
    isPublished: row.is_published,
    createdAt: row.created_at,
    isDemo: row.is_demo,
    embedUrl: row.kind === "video" ? getMediaEmbedUrl(row.url) : null,
  };
}

function includePublicRelations(
  media: MediaRecord,
  tournaments: TournamentRecord[],
  members: MemberRecord[],
): MediaRecord {
  const tournament = tournaments.find(
    (item) => item.id === media.tournamentId && item.isPublished,
  );
  const member = members.find(
    (item) => item.id === media.memberId && item.status === "active",
  );

  return {
    ...media,
    relatedTournament: tournament
      ? { id: tournament.id, slug: tournament.slug, name: tournament.name }
      : null,
    relatedMember: member
      ? { slug: member.slug, username: member.username }
      : null,
  };
}

function includeDemoRelations(media: MediaRecord): MediaRecord {
  const tournament = DEMO_TOURNAMENTS.find(
    (item) =>
      item.id === media.tournamentId && item.isPublished,
  );
  const member = DEMO_MEMBERS.find(
    (item) => item.id === media.memberId && item.status === "active",
  );

  return {
    ...media,
    embedUrl: media.kind === "video" ? getMediaEmbedUrl(media.url) : null,
    relatedTournament: tournament
      ? {
          id: tournament.id,
          slug: tournament.slug,
          name: tournament.name,
        }
      : null,
    relatedMember: member
      ? { slug: member.slug, username: member.username }
      : null,
  };
}

function sortMedia(items: MediaRecord[]) {
  return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function getDemoMedia(filters: MediaFilters) {
  const {
    kind,
    tournamentId,
    memberId,
    tag,
    page = 1,
    pageSize = 12,
  } = filters;
  let items = DEMO_MEDIA.filter((media) => media.isPublished);

  if (kind) items = items.filter((media) => media.kind === kind);
  if (tournamentId) {
    items = items.filter((media) => media.tournamentId === tournamentId);
  }
  if (memberId) items = items.filter((media) => media.memberId === memberId);
  if (tag) {
    const normalizedTag = tag.trim().toLocaleLowerCase();
    items = items.filter((media) =>
      media.tags.some((item) => item.toLocaleLowerCase() === normalizedTag),
    );
  }

  const sorted = sortMedia(items);
  const total = sorted.length;
  const safePageSize = Number.isFinite(pageSize)
    ? Math.max(1, Math.floor(pageSize))
    : 12;
  const safePage = Number.isFinite(page) ? Math.max(1, Math.floor(page)) : 1;
  const start = (safePage - 1) * safePageSize;
  return {
    items: sorted
      .slice(start, start + safePageSize)
      .map(includeDemoRelations),
    total,
  };
}

async function addPublicRelations(items: MediaRecord[]) {
  const [tournaments, memberResults] = await Promise.all([
    getTournaments(),
    getMembers({ status: "active", pageSize: 10_000 }),
  ]);
  return items.map((item) =>
    includePublicRelations(item, tournaments, memberResults.items),
  );
}

async function getMediaFromDatabase(
  filters: MediaFilters,
): Promise<{ items: MediaRecord[]; total: number }> {
  "use cache";
  cacheLife("hours");
  cacheTag(
    PUBLIC_CACHE_TAGS.media,
    PUBLIC_CACHE_TAGS.members,
    PUBLIC_CACHE_TAGS.tournaments,
  );

  const {
    kind,
    tournamentId,
    memberId,
    tag,
    page = 1,
    pageSize = 12,
  } = filters;
  const safePageSize = Number.isFinite(pageSize)
    ? Math.max(1, Math.floor(pageSize))
    : 12;
  const safePage = Number.isFinite(page) ? Math.max(1, Math.floor(page)) : 1;
  const start = (safePage - 1) * safePageSize;
  const client = createPublicClient();
  let request = client
    .from("media")
    .select(MEDIA_PUBLIC_COLUMNS, { count: "exact" })
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (kind) request = request.eq("kind", kind);
  if (tournamentId) request = request.eq("tournament_id", tournamentId);
  if (memberId) request = request.eq("member_id", memberId);
  if (!tag) request = request.range(start, start + safePageSize - 1);

  const { data, error, count } = await request;
  throwQueryError(error, "fetch media");

  let rows = data ?? [];
  let total = count ?? rows.length;
  if (tag) {
    const normalizedTag = tag.trim().toLocaleLowerCase();
    rows = rows.filter((item) =>
      item.tags.some((current) => current.toLocaleLowerCase() === normalizedTag),
    );
    total = rows.length;
    rows = rows.slice(start, start + safePageSize);
  }

  return {
    items: await addPublicRelations(rows.map(mapMedia)),
    total,
  };
}

export function getMedia(
  filters: MediaFilters = {},
): Promise<{ items: MediaRecord[]; total: number }> {
  return selectDataSource(
    () => getDemoMedia(filters),
    () => getMediaFromDatabase(filters),
  );
}

async function getFeaturedMediaFromDatabase(
  limit: number,
): Promise<MediaRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(
    PUBLIC_CACHE_TAGS.media,
    PUBLIC_CACHE_TAGS.members,
    PUBLIC_CACHE_TAGS.tournaments,
  );

  const safeLimit = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 4;
  if (safeLimit === 0) return [];
  const { data, error } = await createPublicClient()
    .from("media")
    .select(MEDIA_PUBLIC_COLUMNS)
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(safeLimit);
  throwQueryError(error, "fetch featured media");
  return addPublicRelations((data ?? []).map(mapMedia));
}

export function getFeaturedMedia(limit = 4): Promise<MediaRecord[]> {
  return selectDataSource(
    () =>
      sortMedia(DEMO_MEDIA.filter((media) => media.isPublished))
        .slice(0, Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 4)
        .map(includeDemoRelations),
    () => getFeaturedMediaFromDatabase(limit),
  );
}
