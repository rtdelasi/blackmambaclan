import { describe, expect, it } from "vitest";
import { leaderSchema } from "./leader";

const validLeader = {
  alias: "ViperOne",
  slug: "viper-one",
  fullName: "",
  position: "Clan Captain",
  bio: "Leads competitive strategy.",
  responsibilities: ["Match scheduling", "Roster discipline"],
  experience: "3 years in Division 1",
  statement: "Discipline wins championships.",
  memberId: "",
  sortOrder: 1,
  isActive: true,
};

describe("leaderSchema", () => {
  it("accepts a valid leader payload", () => {
    const parsed = leaderSchema.safeParse(validLeader);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.fullName).toBeNull();
    expect(parsed.data.memberId).toBeNull();
    expect(parsed.data.responsibilities).toHaveLength(2);
  });

  it("rejects invalid slug and invalid memberId", () => {
    const parsed = leaderSchema.safeParse({
      ...validLeader,
      slug: "Viper One!",
      memberId: "not-a-uuid",
    });
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    const errors = parsed.error.flatten().fieldErrors;
    expect(errors.slug).toBeDefined();
    expect(errors.memberId).toBeDefined();
  });
});
