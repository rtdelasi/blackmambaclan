import type { MediaFilters } from "@/lib/queries/media";
import type { MediaKind } from "@/lib/queries/types";

export interface ParsedMediaFilters {
  kind?: MediaKind;
  tournamentId?: string;
  memberId?: string;
  tag?: string;
  page: number;
}

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function trimmedParam(
  value: string | string[] | undefined,
): string | undefined {
  const trimmed = firstParam(value)?.trim();
  return trimmed || undefined;
}

export function parseMediaSearchParams(
  params: Record<string, string | string[] | undefined>,
): ParsedMediaFilters {
  const rawKind = firstParam(params.kind);
  const rawPage = Number(firstParam(params.page) ?? "1");

  return {
    kind:
      rawKind === "image" || rawKind === "video"
        ? rawKind
        : undefined,
    tournamentId: trimmedParam(params.tournamentId),
    memberId: trimmedParam(params.memberId),
    tag: trimmedParam(params.tag),
    page:
      Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1,
  };
}

export function buildMediaQueryString(
  filters: Partial<MediaFilters>,
): string {
  const params = new URLSearchParams();
  if (filters.kind) params.set("kind", filters.kind);
  if (filters.tournamentId?.trim()) {
    params.set("tournamentId", filters.tournamentId.trim());
  }
  if (filters.memberId?.trim()) {
    params.set("memberId", filters.memberId.trim());
  }
  if (filters.tag?.trim()) params.set("tag", filters.tag.trim());
  if (
    filters.page &&
    Number.isFinite(filters.page) &&
    filters.page > 1
  ) {
    params.set("page", String(Math.floor(filters.page)));
  }

  const query = params.toString();
  return query ? `?${query}` : "";
}

export function hasActiveMediaFilters(filters: ParsedMediaFilters): boolean {
  return Boolean(
    filters.kind ||
      filters.tournamentId ||
      filters.memberId ||
      filters.tag,
  );
}
