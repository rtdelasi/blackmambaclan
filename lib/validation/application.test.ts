import { describe, expect, it } from "vitest";
import { applicationSchema, type ApplicationInput } from "./application";

const defaultApplication: ApplicationInput = {
  gamingUsername: "MambaPlayer",
  efootballId: "",
  contactWhatsapp: "+15555550123",
  contactEmail: "",
  country: "",
  competitiveLevel: "competitive",
  division: "",
  teamStrength: undefined,
  preferredPlaystyle: "",
  preferredFormation: "",
  experience: "",
  whyJoin: "",
  extraInfo: "",
  consentToContact: true,
};

function validApplication(overrides: Record<string, unknown> = {}): unknown {
  return {
    ...defaultApplication,
    ...overrides,
  };
}

describe("applicationSchema", () => {
  it("accepts database length boundaries and normalizes blank optional fields", () => {
    const result = applicationSchema.safeParse(
      validApplication({
        gamingUsername: "x".repeat(40),
        contactWhatsapp: "1".repeat(20),
        teamStrength: 5000,
        experience: "x".repeat(1500),
      }),
    );

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.efootballId).toBeUndefined();
      expect(result.data.contactEmail).toBeUndefined();
      expect(result.data.preferredPlaystyle).toBeUndefined();
    }
  });

  it.each([
    ["gamingUsername", { gamingUsername: "x" }],
    ["gamingUsername", { gamingUsername: "x".repeat(41) }],
    ["contactWhatsapp", { contactWhatsapp: "1".repeat(6) }],
    ["contactWhatsapp", { contactWhatsapp: "1".repeat(21) }],
    ["contactEmail", { contactEmail: "not-an-email" }],
    ["competitiveLevel", { competitiveLevel: "pro" }],
    ["teamStrength", { teamStrength: -1 }],
    ["teamStrength", { teamStrength: 5001 }],
    ["teamStrength", { teamStrength: 3.5 }],
    ["preferredPlaystyle", { preferredPlaystyle: "pressing" }],
    ["experience", { experience: "x".repeat(1501) }],
    ["whyJoin", { whyJoin: "x".repeat(1501) }],
    ["extraInfo", { extraInfo: "x".repeat(1501) }],
    ["consentToContact", { consentToContact: false }],
  ] as const)("rejects an invalid %s value", (_field, override) => {
    expect(applicationSchema.safeParse(validApplication(override)).success).toBe(
      false,
    );
  });

  it("counts Unicode code points like PostgreSQL char_length", () => {
    const result = applicationSchema.safeParse(
      validApplication({ gamingUsername: "😀".repeat(40) }),
    );

    expect(result.success).toBe(true);
  });
});
