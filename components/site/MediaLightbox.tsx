"use client";

import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { Button, Modal } from "@/components/ui";
import type { MediaRecord } from "@/lib/queries/types";
import { getMediaAltText } from "@/lib/utils/media";

interface MediaLightboxProps {
  media: MediaRecord | null;
  loadedVideoId: string | null;
  images: MediaRecord[];
  onNavigate: (media: MediaRecord) => void;
  onLoadVideo: (mediaId: string) => void;
  onClose: () => void;
}

export function MediaLightbox({
  media,
  loadedVideoId,
  images,
  onNavigate,
  onLoadVideo,
  onClose,
}: MediaLightboxProps) {
  const touchStartX = React.useRef<number | null>(null);
  const imageIndex = media?.kind === "image"
    ? images.findIndex((item) => item.id === media.id)
    : -1;

  const moveImage = React.useCallback(
    (direction: -1 | 1) => {
      if (imageIndex < 0 || images.length < 2) return;
      const nextIndex = (imageIndex + direction + images.length) % images.length;
      onNavigate(images[nextIndex]);
    },
    [imageIndex, images, onNavigate],
  );

  React.useEffect(() => {
    if (media?.kind !== "image" || images.length < 2) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        moveImage(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        moveImage(1);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [images.length, media?.kind, moveImage]);

  const isImage = media?.kind === "image";
  const isVideoLoaded = media?.id === loadedVideoId;

  return (
    <Modal
      open={media !== null}
      onClose={onClose}
      title={media?.title ?? ""}
      description={media?.caption ?? undefined}
      size="lg"
      className="max-w-5xl"
    >
      {media && (
        <div className="space-y-4">
          {isImage ? (
            <div
              className="relative aspect-[4/3] max-h-[60vh] overflow-hidden rounded-md border border-border bg-bg touch-pan-y"
              onTouchStart={(event) => {
                touchStartX.current =
                  event.changedTouches.item(0)?.clientX ?? null;
              }}
              onTouchEnd={(event) => {
                const endX = event.changedTouches.item(0)?.clientX;
                const startX = touchStartX.current;
                touchStartX.current = null;
                if (startX === null || endX === undefined) return;
                const distance = endX - startX;
                if (Math.abs(distance) < 48) return;
                moveImage(distance > 0 ? -1 : 1);
              }}
            >
              <Image
                src={media.url}
                alt={getMediaAltText(media)}
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 80vw"
                className="object-contain"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => moveImage(-1)}
                    aria-label="Previous image"
                    className="absolute left-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-border-strong bg-bg/90 text-white transition-colors hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <ChevronLeft className="size-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveImage(1)}
                    aria-label="Next image"
                    className="absolute right-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-border-strong bg-bg/90 text-white transition-colors hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <ChevronRight className="size-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          ) : media.embedUrl && isVideoLoaded ? (
            <div className="relative aspect-video overflow-hidden rounded-md border border-border bg-bg">
              <iframe
                src={media.embedUrl}
                title={`${media.title} video`}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="encrypted-media; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 size-full border-0"
              />
            </div>
          ) : (
            <div className="relative aspect-video overflow-hidden rounded-md border border-border bg-bg">
              {media.thumbnailUrl ? (
                <Image
                  src={media.thumbnailUrl}
                  alt={getMediaAltText(media)}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 80vw"
                  className="object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-silver">
                  <Play className="size-12" aria-hidden="true" />
                </div>
              )}
              {media.embedUrl ? (
                <div className="absolute inset-0 flex items-center justify-center bg-bg/35">
                  <Button
                    onClick={() => onLoadVideo(media.id)}
                    aria-label={`Load video: ${media.title}`}
                    className="min-h-12"
                  >
                    <Play className="size-4 fill-current" aria-hidden="true" />
                    Load video
                  </Button>
                </div>
              ) : (
                <p className="absolute inset-x-3 bottom-3 rounded-md bg-bg/90 p-3 text-center text-sm text-silver">
                  This video link is not supported for embedding.
                </p>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            {isImage && images.length > 1 ? (
              <p className="font-mono text-xs text-muted" aria-live="polite">
                Image {imageIndex + 1} of {images.length}
              </p>
            ) : (
              <span />
            )}
            <div className="flex flex-wrap gap-3">
              {media.relatedTournament && (
                <Link
                  href={`/hall-of-fame/${media.relatedTournament.slug}`}
                  onClick={onClose}
                  className="min-h-11 inline-flex items-center rounded-md border border-border px-3 text-sm text-silver transition-colors hover:border-border-strong hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {media.relatedTournament.name}
                </Link>
              )}
              {media.relatedMember && (
                <Link
                  href={`/players/${media.relatedMember.slug}`}
                  onClick={onClose}
                  className="min-h-11 inline-flex items-center rounded-md border border-border px-3 text-sm text-silver transition-colors hover:border-border-strong hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {media.relatedMember.username}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
