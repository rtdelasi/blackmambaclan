import { describe, expect, it } from "vitest";
import { getMediaEmbedUrl, mediaVideoUrlSchema } from "./media";

describe("media video URL validation", () => {
  it("accepts YouTube and returns a privacy-enhanced embed URL", () => {
    const url = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

    expect(mediaVideoUrlSchema.safeParse(url).success).toBe(true);
    expect(getMediaEmbedUrl(url)).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=0",
    );
  });

  it("accepts TikTok video links", () => {
    const url = "https://www.tiktok.com/@player/video/1234567890123456789";

    expect(mediaVideoUrlSchema.safeParse(url).success).toBe(true);
    expect(getMediaEmbedUrl(url)).toBe(
      "https://www.tiktok.com/player/v1/1234567890123456789?autoplay=0",
    );
  });

  it.each([
    "https://example.com/watch?v=dQw4w9WgXcQ",
    "http://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://www.youtube.com/channel/UC123",
    "https://www.tiktok.com/@player",
  ])("rejects unsupported or non-video URLs: %s", (url) => {
    expect(mediaVideoUrlSchema.safeParse(url).success).toBe(false);
    expect(getMediaEmbedUrl(url)).toBeNull();
  });
});
