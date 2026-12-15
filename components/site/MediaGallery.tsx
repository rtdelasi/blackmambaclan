"use client";

import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Image as ImageIcon, Play } from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
} from "@/components/ui";
import { MediaLightbox } from "@/components/site/MediaLightbox";
import type { MediaFilters } from "@/lib/queries/media";
import type { MediaKind, MediaRecord, TournamentRecord } from "@/lib/queries/types";
import {
  buildMediaQueryString,
  hasActiveMediaFilters,
  type ParsedMediaFilters,
} from "@/lib/utils/mediaFilters";
import { getMediaAltText } from "@/lib/utils/media";

interface MediaPageResponse {
  items: MediaRecord[];
  total: number;
  page: number;
}

interface MediaGalleryProps {
  items: MediaRecord[];
  total: number;
  filters: ParsedMediaFilters;
  tournaments: Pick<TournamentRecord, "id" | "name">[];
  initialItemId?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isMediaRecord(value: unknown): value is MediaRecord {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    (value.kind === "image" || value.kind === "video") &&
    typeof value.title === "string" &&
    (typeof value.caption === "string" || value.caption === null) &&
    typeof value.url === "string" &&
    (typeof value.thumbnailUrl === "string" || value.thumbnailUrl === null) &&
    (typeof value.tournamentId === "string" || value.tournamentId === null) &&
    (typeof value.memberId === "string" || value.memberId === null) &&
    Array.isArray(value.tags) &&
    value.tags.every((tag) => typeof tag === "string") &&
    typeof value.isPublished === "boolean" &&
    typeof value.createdAt === "string" &&
    typeof value.isDemo === "boolean"
  );
}

function isMediaPageResponse(value: unknown): value is MediaPageResponse {
  return (
    isRecord(value) &&
    Array.isArray(value.items) &&
    value.items.every(isMediaRecord) &&
    typeof value.total === "number" &&
    Number.isInteger(value.total) &&
    typeof value.page === "number" &&
    Number.isInteger(value.page)
  );
}

export function MediaGallery({
  items: initialItems,
  total: initialTotal,
  filters,
  tournaments,
  initialItemId,
}: MediaGalleryProps) {
  const router = useRouter();
  const [items, setItems] = React.useState(initialItems);
  const [total, setTotal] = React.useState(initialTotal);
  const [nextPage, setNextPage] = React.useState(filters.page + 1);
  const [isLoading, setIsLoading] = React.useState(false);
  const [loadError, setLoadError] = React.useState(false);
  const [loadedVideoId, setLoadedVideoId] = React.useState<string | null>(null);
  const [activeMedia, setActiveMedia] = React.useState<MediaRecord | null>(
    () =>
      initialItemId
        ? initialItems.find((item) => item.id === initialItemId) ?? null
        : null,
  );
  const images = React.useMemo(
    () => items.filter((item) => item.kind === "image"),
    [items],
  );
  const hasFilters = hasActiveMediaFilters(filters);

  const closeLightbox = React.useCallback(() => {
    setActiveMedia(null);
    setLoadedVideoId(null);
  }, []);
  const selectMedia = React.useCallback((media: MediaRecord) => {
    setLoadedVideoId(null);
    setActiveMedia(media);
  }, []);

  const changeFilters = React.useCallback(
    (updates: Partial<MediaFilters>) => {
      const query = buildMediaQueryString({
        ...filters,
        ...updates,
        page: 1,
      });
      router.push(`/media${query}`, { scroll: false });
    },
    [filters, router],
  );

  const loadMore = React.useCallback(async () => {
    setIsLoading(true);
    setLoadError(false);
    try {
      const query = buildMediaQueryString({ ...filters, page: nextPage });
      const response = await fetch(`/api/media${query}`, {
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) {
        throw new Error("The media request failed.");
      }

      const payload: unknown = await response.json();
      if (!isMediaPageResponse(payload)) {
        throw new Error("The media response was invalid.");
      }

      setItems((current) => {
        const existingIds = new Set(current.map((item) => item.id));
        return [
          ...current,
          ...payload.items.filter((item) => !existingIds.has(item.id)),
        ];
      });
      setTotal(payload.total);
      setNextPage((current) => current + 1);
    } catch (error) {
      console.error("Unable to load additional media.", error);
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  }, [filters, nextPage]);

  function chooseKind(kind?: MediaKind) {
    changeFilters({ kind });
  }

  function chooseTournament(tournamentId: string) {
    changeFilters({
      tournamentId:
        filters.tournamentId === tournamentId ? undefined : tournamentId,
    });
  }

  return (
    <div>
      <div className="mb-6 space-y-4 rounded-lg border border-border bg-surface-2 p-4 sm:p-5">
        <div role="group" aria-label="Filter by media type" className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={!hasFilters ? "primary" : "secondary"}
            aria-pressed={!hasFilters}
            onClick={() =>
              changeFilters({
                kind: undefined,
                tournamentId: undefined,
                memberId: undefined,
                tag: undefined,
              })
            }
          >
            All
          </Button>
          <Button
            size="sm"
            variant={filters.kind === "image" ? "primary" : "secondary"}
            aria-pressed={filters.kind === "image"}
            onClick={() => chooseKind("image")}
          >
            Images
          </Button>
          <Button
            size="sm"
            variant={filters.kind === "video" ? "primary" : "secondary"}
            aria-pressed={filters.kind === "video"}
            onClick={() => chooseKind("video")}
          >
            Videos
          </Button>
        </div>

        {tournaments.length > 0 && (
          <div className="space-y-2">
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted">
              Tournament
            </h2>
            <div
              role="group"
              aria-label="Filter by tournament"
              className="flex flex-wrap gap-2"
            >
              {tournaments.map((tournament) => (
                <Button
                  key={tournament.id}
                  size="sm"
                  variant={
                    filters.tournamentId === tournament.id
                      ? "primary"
                      : "secondary"
                  }
                  aria-pressed={filters.tournamentId === tournament.id}
                  onClick={() => chooseTournament(tournament.id)}
                >
                  {tournament.name}
                </Button>
              ))}
            </div>
          </div>
        )}

        {hasFilters && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              changeFilters({
                kind: undefined,
                tournamentId: undefined,
                memberId: undefined,
                tag: undefined,
              })
            }
          >
            Clear filters
          </Button>
        )}
      </div>

      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <p aria-live="polite" className="text-sm text-silver">
          Showing {Math.min(items.length, total)} of {total}{" "}
          {total === 1 ? "highlight" : "highlights"}
        </p>
      </div>

      {items.length > 0 ? (
        <>
          <div className="columns-1 gap-4 sm:columns-2 xl:columns-3 2xl:columns-4">
            {items.map((item, index) => {
              const thumbnail =
                item.thumbnailUrl ?? (item.kind === "image" ? item.url : null);
              const ratioClass =
                index % 5 === 1 ? "aspect-[4/5]" : "aspect-[4/3]";

              return (
                <article
                  key={item.id}
                  className="mb-4 break-inside-avoid overflow-hidden rounded-lg border border-border bg-surface-2"
                >
                  <button
                    type="button"
                    onClick={() => selectMedia(item)}
                    aria-label={
                      item.kind === "image"
                        ? `View image: ${item.title}`
                        : `Preview video: ${item.title}`
                    }
                    className="group relative block w-full overflow-hidden bg-bg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <div className={`relative ${ratioClass}`}>
                      {thumbnail ? (
                        <Image
                          src={thumbnail}
                          alt={getMediaAltText(item)}
                          fill
                          unoptimized
                          loading={index === 0 ? "eager" : "lazy"}
                          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-silver">
                          <Play className="size-10" aria-hidden="true" />
                        </div>
                      )}
                      <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                        <Badge variant={item.kind === "video" ? "accent" : "default"}>
                          {item.kind}
                        </Badge>
                        {item.kind === "video" && (
                          <span className="flex size-10 items-center justify-center rounded-full border border-border-strong bg-bg/90 text-white">
                            <Play
                              className="size-4 fill-current"
                              aria-hidden="true"
                            />
                          </span>
                        )}
                      </div>
                      {!thumbnail && (
                        <span className="sr-only">
                          No thumbnail available for {item.title}
                        </span>
                      )}
                    </div>
                  </button>

                  <div className="space-y-2 p-4">
                    <h2 className="font-display text-lg font-bold uppercase tracking-wide text-white">
                      {item.title}
                    </h2>
                    {item.caption && (
                      <p className="text-sm leading-relaxed text-silver">
                        {item.caption}
                      </p>
                    )}
                    {(item.relatedTournament || item.relatedMember) && (
                      <div className="flex flex-wrap gap-x-3 gap-y-1 border-t border-border pt-3 text-xs">
                        {item.relatedTournament && (
                          <Link
                            href={`/hall-of-fame/${item.relatedTournament.slug}`}
                            className="text-silver underline decoration-border-strong underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                          >
                            {item.relatedTournament.name}
                          </Link>
                        )}
                        {item.relatedMember && (
                          <Link
                            href={`/players/${item.relatedMember.slug}`}
                            className="text-silver underline decoration-border-strong underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                          >
                            {item.relatedMember.username}
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {loadError && (
            <ErrorState
              className="mt-6"
              title="Could not load more media"
              description="Check your connection and try again. The highlights already shown are still available."
              action={
                <Button
                  onClick={() => void loadMore()}
                  variant="secondary"
                  size="sm"
                >
                  Try again
                </Button>
              }
            />
          )}

          {items.length < total && (
            <div className="mt-8 flex justify-center">
              <Button
                onClick={() => void loadMore()}
                variant="secondary"
                loading={isLoading}
              >
                Load more
              </Button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          icon={<ImageIcon className="size-5" aria-hidden="true" />}
          title={hasFilters ? "No media matches these filters" : "No media yet"}
          description={
            hasFilters
              ? "Try another media type or tournament to explore the gallery."
              : "Published match photos and videos will appear here."
          }
          action={
            hasFilters ? (
              <Button
                variant="secondary"
                onClick={() =>
                  changeFilters({
                    kind: undefined,
                    tournamentId: undefined,
                    memberId: undefined,
                    tag: undefined,
                  })
                }
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      )}

      <MediaLightbox
        media={activeMedia}
        loadedVideoId={loadedVideoId}
        images={images}
        onNavigate={selectMedia}
        onLoadVideo={setLoadedVideoId}
        onClose={closeLightbox}
      />
    </div>
  );
}
