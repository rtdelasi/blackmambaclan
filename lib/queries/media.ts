import { DEMO_MEDIA } from "@/lib/demo/media";
import type { MediaKind, MediaRecord } from "@/lib/queries/types";

export interface MediaFilters {
  kind?: MediaKind;
  tournamentId?: string;
  memberId?: string;
  tag?: string;
  page?: number;
  pageSize?: number;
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
  if (tag) items = items.filter((m) => m.tags.includes(tag));

  items = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const total = items.length;
  const start = (Math.max(1, page) - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total,
  };
}

export async function getFeaturedMedia(limit = 4): Promise<MediaRecord[]> {
  return DEMO_MEDIA.filter((m) => m.isPublished)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}
