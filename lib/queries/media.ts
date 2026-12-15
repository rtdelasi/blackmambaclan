import { DEMO_MEDIA } from "@/lib/demo/media";
import { DEMO_TOURNAMENTS } from "@/lib/demo/achievements";
import { DEMO_MEMBERS } from "@/lib/demo/members";
import type { MediaKind, MediaRecord } from "@/lib/queries/types";
import { getMediaEmbedUrl } from "@/lib/validation/media";

export const MEDIA_PUBLIC_COLUMNS = [
  "id",
  "kind",
  "title",
  "caption",
  "url",
  "thumbnail_url",
  "tournament_id",
  "member_id",
  "tags",
  "is_published",
  "is_demo",
  "created_at",
] as const;

export interface MediaFilters {
  kind?: MediaKind;
  tournamentId?: string;
  memberId?: string;
  tag?: string;
  page?: number;
  pageSize?: number;
}

function includePublicRelations(media: MediaRecord): MediaRecord {
  const tournament = DEMO_TOURNAMENTS.find(
    (item) => item.id === media.tournamentId && item.isPublished,
  );
  const member = DEMO_MEMBERS.find(
    (item) => item.id === media.memberId && item.status === "active",
  );

  return {
    ...media,
    embedUrl: media.kind === "video" ? getMediaEmbedUrl(media.url) : null,
    relatedTournament: tournament
      ? { id: tournament.id, slug: tournament.slug, name: tournament.name }
      : null,
    relatedMember: member
      ? { slug: member.slug, username: member.username }
      : null,
  };
}

export async function getMedia(
  filters: MediaFilters = {},
): Promise<{ items: MediaRecord[]; total: number }> {
  const {
    kind,
    tournamentId,
    memberId,
    tag,
    page = 1,
    pageSize = 12,
  } = filters;

  let items = DEMO_MEDIA.filter((m) => m.isPublished);

  if (kind) items = items.filter((m) => m.kind === kind);
  if (tournamentId) {
    items = items.filter((m) => m.tournamentId === tournamentId);
  }
  if (memberId) items = items.filter((m) => m.memberId === memberId);
  if (tag) {
    const normalizedTag = tag.trim().toLocaleLowerCase();
    items = items.filter((m) =>
      m.tags.some((item) => item.toLocaleLowerCase() === normalizedTag),
    );
  }

  items = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const total = items.length;
  const safePageSize = Number.isFinite(pageSize)
    ? Math.max(1, Math.floor(pageSize))
    : 12;
  const safePage = Number.isFinite(page)
    ? Math.max(1, Math.floor(page))
    : 1;
  const start = (safePage - 1) * safePageSize;
  return {
    items: items
      .slice(start, start + safePageSize)
      .map(includePublicRelations),
    total,
  };
}

export async function getFeaturedMedia(limit = 4): Promise<MediaRecord[]> {
  return DEMO_MEDIA.filter((m) => m.isPublished)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 4)
    .map(includePublicRelations);
}
