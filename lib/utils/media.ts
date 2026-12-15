import type { MediaRecord } from "@/lib/queries/types";

export function getMediaAltText(
  media: Pick<MediaRecord, "title" | "caption">,
): string {
  return media.caption ? `${media.title}: ${media.caption}` : media.title;
}
