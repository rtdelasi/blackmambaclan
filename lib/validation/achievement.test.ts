import { describe, expect, it } from "vitest";
import { achievementSchema, tournamentSchema } from "./achievement";

describe("achievementSchema", () => {
  it("accepts a valid achievement payload", () => {
    const parsed = achievementSchema.safeParse({
      title: "East Africa Cup Champions",
      slug: "east-africa-cup-champions",
      description: "Undefeated run.",
      achievedOn: "2025-11-10",
      category: "clan",
      tournamentId: "",
      isFeatured: true,
      isPublished: true,
      memberIds: [],
    });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.tournamentId).toBeNull();
  });

  it("rejects invalid slug and invalid date", () => {
    const parsed = achievementSchema.safeParse({
      title: "Test",
      slug: "Bad Slug",
      description: "",
      achievedOn: "2025/11/10",
      category: "clan",
      tournamentId: "",
      isFeatured: false,
      isPublished: true,
      memberIds: [],
    });
    expect(parsed.success).toBe(false);
  });
});

describe("tournamentSchema", () => {
  it("rejects endsOn earlier than startsOn", () => {
    const parsed = tournamentSchema.safeParse({
      name: "Mamba Cup",
      slug: "mamba-cup",
      organizer: "BMC",
      startsOn: "2025-10-10",
      endsOn: "2025-10-08",
      result: "Champions",
      description: "",
      isPublished: true,
    });
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(parsed.error.flatten().fieldErrors.endsOn).toBeDefined();
  });
});
