import { describe, expect, it } from "vitest";
import { parseSettingsLines, siteSettingsFormSchema } from "./settings";

describe("siteSettingsFormSchema", () => {
  it("validates settings and leaves blank overrides undefined", () => {
    const parsed = siteSettingsFormSchema.safeParse({
      clanName: "BLACK MAMBA CLAN",
      slogan: "Strike First. Strike Clean.",
      motto: "Discipline over noise.",
      foundedYear: "2023",
      heroIntro: "Competitive eFootball clan built on structure.",
      aboutSummary: "A disciplined squad competing across regional leagues.",
      socialInstagram: "@blackmambaclan",
      socialTiktok: "",
      socialYoutube: "https://youtube.com/@blackmambaclan",
      socialWhatsapp: "",
      socialDiscord: "",
      aboutOrigin: "Founded in 2023.",
      aboutPurpose: "Compete at the highest level.",
      aboutMission: "Develop disciplined players.",
      aboutVision: "Regional dominance.",
      aboutPhilosophy: "Control tempo.",
      aboutCulture: "Respect and accountability.",
      aboutStructure: "Led by Captain and Council.",
      aboutDifferentiators: ["Structured scrims"],
      requirements: ["Division 2+"],
      expectations: ["Weekly scrims"],
      eligibilityChecklist: ["Active eFootball account"],
      overrideActiveMembers: "",
      overrideTotalAchievements: "",
      overrideTournamentsEntered: "",
      overrideWins: "",
      overrideMatchesPlayed: "",
      overrideWinRate: "68.5",
    });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.overrideActiveMembers).toBeUndefined();
    expect(parsed.data.overrideWinRate).toBe(68.5);
  });

  it("parses non-empty trimmed lines", () => {
    expect(parseSettingsLines(" Line 1 \n\n  Line 2\r\n")).toEqual([
      "Line 1",
      "Line 2",
    ]);
  });
});
