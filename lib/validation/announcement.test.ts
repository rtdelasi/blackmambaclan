import { describe, expect, it } from "vitest";
import { announcementSchema } from "./announcement";

describe("announcementSchema", () => {
  it("accepts valid announcement and converts publishAt to ISO", () => {
    const parsed = announcementSchema.safeParse({
      title: "Season 4 Tryouts Open",
      slug: "season-4-tryouts-open",
      excerpt: "Apply before Friday.",
      body: "Black Mamba Clan is opening tryouts for competitive Division 1 players.",
      isPinned: true,
      isPublished: true,
      publishAt: "2026-12-21T12:00",
    });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.publishAt).toContain("2026-12-21");
  });

  it("rejects short body and invalid publishAt", () => {
    const parsed = announcementSchema.safeParse({
      title: "Test",
      slug: "test",
      excerpt: "",
      body: "Too short",
      isPinned: false,
      isPublished: false,
      publishAt: "not-a-date",
    });
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    const errors = parsed.error.flatten().fieldErrors;
    expect(errors.body).toBeDefined();
    expect(errors.publishAt).toBeDefined();
  });
});
