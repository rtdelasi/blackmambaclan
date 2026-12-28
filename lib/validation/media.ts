import { z } from "zod";

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
]);
const TIKTOK_HOSTS = new Set([
  "tiktok.com",
  "www.tiktok.com",
  "m.tiktok.com",
]);

export function getMediaEmbedUrl(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" || url.username || url.password || url.port) {
    return null;
  }

  const host = url.hostname.toLowerCase();
  if (YOUTUBE_HOSTS.has(host)) {
    const videoId =
      host === "youtu.be"
        ? url.pathname.split("/").filter(Boolean)[0]
        : url.pathname === "/watch"
          ? url.searchParams.get("v")
          : url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1];

    return videoId && /^[\w-]{11}$/.test(videoId)
      ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=0`
      : null;
  }

  if (TIKTOK_HOSTS.has(host)) {
    const videoId = url.pathname.match(/\/video\/(\d{8,24})(?:\/|$)/)?.[1];
    return videoId
      ? `https://www.tiktok.com/player/v1/${videoId}?autoplay=0`
      : null;
  }

  return null;
}

export const mediaVideoUrlSchema = z
  .string()
  .trim()
  .url("Enter a valid video URL.")
  .refine((value) => getMediaEmbedUrl(value) !== null, {
    message: "Use a supported YouTube or TikTok video URL.",
  });

export type MediaVideoUrl = z.infer<typeof mediaVideoUrlSchema>;

export function parseMediaTags(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter((tag) => tag.length > 0),
    ),
  );
}

const optionalUuid = z
  .union([z.string().trim().uuid("Invalid selection."), z.literal("")])
  .transform((value) => (value === "" ? null : value))
  .nullable();

const optionalCaption = z
  .string()
  .trim()
  .max(400, "Caption must be 400 characters or fewer.")
  .transform((value) => (value.length === 0 ? null : value))
  .nullable();

export const mediaTagsSchema = z
  .array(
    z
      .string()
      .trim()
      .min(1)
      .max(32, "Each tag must be 32 characters or fewer."),
  )
  .max(10, "Maximum of 10 tags allowed.");

export const mediaImageBatchSchema = z.object({
  title: z
    .string()
    .trim()
    .max(120, "Title must be 120 characters or fewer."),
  caption: optionalCaption,
  tournamentId: optionalUuid,
  memberId: optionalUuid,
  tags: mediaTagsSchema,
  isPublished: z.boolean(),
});

export const mediaVideoSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(120, "Title must be 120 characters or fewer."),
  url: mediaVideoUrlSchema,
  caption: optionalCaption,
  tournamentId: optionalUuid,
  memberId: optionalUuid,
  tags: mediaTagsSchema,
  isPublished: z.boolean(),
});

export const mediaUpdateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(120, "Title must be 120 characters or fewer."),
  caption: optionalCaption,
  tournamentId: optionalUuid,
  memberId: optionalUuid,
  tags: mediaTagsSchema,
  isPublished: z.boolean(),
});
