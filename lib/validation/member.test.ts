import { describe, expect, it } from "vitest";
import { memberSchema } from "./member";

const validPayload = {
  username: "MambaStriker",
  slug: "mamba-striker",
  fullName: "",
  clanRole: "Striker Lead",
  bio: "Clinical finisher.",
  playstyle: "quick_counter" as const,
  favoriteFormation: "4-2-3-1",
  efootballId: "EF-10293",
  showGameId: true,
  device: "iPhone 15 Pro",
  teamStrength: "3120",
  division: "Division 1",
  socialLinks: {
    instagram: "@mambastriker",
    tiktok: "",
    youtube: "https://youtube.com/@mambastriker",
    whatsapp: "",
  },
  status: "active" as const,
  isFeatured: true,
  isVerified: true,
  isGamerOfMonth: false,
  joinedAt: "2025-01-15",
  sortOrder: 1,
  achievementIds: [],
};

describe("memberSchema", () => {
  it("accepts a valid member payload and normalizes empty strings", () => {
    const parsed = memberSchema.safeParse(validPayload);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.fullName).toBeNull();
    expect(parsed.data.teamStrength).toBe(3120);
    expect(parsed.data.socialLinks.tiktok).toBeUndefined();
  });

  it("rejects invalid slug format and out-of-range team strength", () => {
    const parsed = memberSchema.safeParse({
      ...validPayload,
      slug: "Mamba Striker!",
      teamStrength: "6000",
    });
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    const errors = parsed.error.flatten().fieldErrors;
    expect(errors.slug).toBeDefined();
    expect(errors.teamStrength).toBeDefined();
  });

  it("rejects javascript: URLs in social links", () => {
    const parsed = memberSchema.safeParse({
      ...validPayload,
      socialLinks: {
        ...validPayload.socialLinks,
        youtube: "javascript://alert(1)",
      },
    });
    expect(parsed.success).toBe(false);
  });
});
