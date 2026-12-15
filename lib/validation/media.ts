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
