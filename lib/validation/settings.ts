import { z } from "zod";

export function parseSettingsLines(raw: string): string[] {
  return raw
    .replaceAll("\r\n", "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function optionalSocialField(max: number) {
  return z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer.`)
    .refine(
      (value) => {
        if (!value || !value.includes("://")) return true;
        try {
          const parsed = new URL(value);
          return parsed.protocol === "https:" || parsed.protocol === "http:";
        } catch {
          return false;
        }
      },
      { message: "Use a handle or a valid http(s) URL." },
    )
    .transform((value) => (value.length === 0 ? undefined : value))
    .optional();
}

function optionalOverrideInt(max: number) {
  return z
    .union([z.string().trim(), z.number()])
    .transform((value) => {
      if (value === "" || value === null || value === undefined) return undefined;
      const parsed = typeof value === "number" ? value : Number(value);
      return Number.isFinite(parsed) ? parsed : Number.NaN;
    })
    .refine(
      (value) =>
        value === undefined ||
        (Number.isInteger(value) && value >= 0 && value <= max),
      { message: `Enter a whole number between 0 and ${max}.` },
    );
}

export const siteSettingsFormSchema = z.object({
  clanName: z
    .string()
    .trim()
    .min(2, "Clan name must be at least 2 characters.")
    .max(80, "Clan name must be 80 characters or fewer."),
  slogan: z
    .string()
    .trim()
    .max(120, "Slogan must be 120 characters or fewer."),
  motto: z
    .string()
    .trim()
    .max(160, "Motto must be 160 characters or fewer."),
  foundedYear: z.coerce
    .number()
    .int("Founded year must be a whole number.")
    .min(2000, "Founded year must be 2000 or later.")
    .max(2035, "Founded year must be 2035 or earlier."),
  heroIntro: z
    .string()
    .trim()
    .min(10, "Hero intro must be at least 10 characters.")
    .max(500, "Hero intro must be 500 characters or fewer."),
  aboutSummary: z
    .string()
    .trim()
    .min(10, "About summary must be at least 10 characters.")
    .max(1000, "About summary must be 1000 characters or fewer."),
  socialInstagram: optionalSocialField(160),
  socialTiktok: optionalSocialField(160),
  socialYoutube: optionalSocialField(200),
  socialWhatsapp: optionalSocialField(200),
  socialDiscord: optionalSocialField(200),
  aboutOrigin: z.string().trim().max(3000),
  aboutPurpose: z.string().trim().max(3000),
  aboutMission: z.string().trim().max(3000),
  aboutVision: z.string().trim().max(3000),
  aboutPhilosophy: z.string().trim().max(3000),
  aboutCulture: z.string().trim().max(3000),
  aboutStructure: z.string().trim().max(3000),
  aboutDifferentiators: z.array(z.string().max(300)).max(20),
  requirements: z.array(z.string().max(300)).max(20),
  expectations: z.array(z.string().max(300)).max(20),
  eligibilityChecklist: z.array(z.string().max(300)).max(20),
  overrideActiveMembers: optionalOverrideInt(10000),
  overrideTotalAchievements: optionalOverrideInt(10000),
  overrideTournamentsEntered: optionalOverrideInt(10000),
  overrideWins: optionalOverrideInt(100000),
  overrideMatchesPlayed: optionalOverrideInt(100000),
  overrideWinRate: z
    .union([z.string().trim(), z.number()])
    .transform((value) => {
      if (value === "" || value === null || value === undefined) return undefined;
      const parsed = typeof value === "number" ? value : Number(value);
      return Number.isFinite(parsed) ? parsed : Number.NaN;
    })
    .refine(
      (value) => value === undefined || (value >= 0 && value <= 100),
      { message: "Win rate must be between 0 and 100." },
    ),
});

export function parseSiteSettingsFormData(formData: FormData) {
  const getString = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };

  return {
    clanName: getString("clanName"),
    slogan: getString("slogan"),
    motto: getString("motto"),
    foundedYear: getString("foundedYear"),
    heroIntro: getString("heroIntro"),
    aboutSummary: getString("aboutSummary"),
    socialInstagram: getString("socialInstagram"),
    socialTiktok: getString("socialTiktok"),
    socialYoutube: getString("socialYoutube"),
    socialWhatsapp: getString("socialWhatsapp"),
    socialDiscord: getString("socialDiscord"),
    aboutOrigin: getString("aboutOrigin"),
    aboutPurpose: getString("aboutPurpose"),
    aboutMission: getString("aboutMission"),
    aboutVision: getString("aboutVision"),
    aboutPhilosophy: getString("aboutPhilosophy"),
    aboutCulture: getString("aboutCulture"),
    aboutStructure: getString("aboutStructure"),
    aboutDifferentiators: parseSettingsLines(getString("aboutDifferentiators")),
    requirements: parseSettingsLines(getString("requirements")),
    expectations: parseSettingsLines(getString("expectations")),
    eligibilityChecklist: parseSettingsLines(getString("eligibilityChecklist")),
    overrideActiveMembers: getString("overrideActiveMembers"),
    overrideTotalAchievements: getString("overrideTotalAchievements"),
    overrideTournamentsEntered: getString("overrideTournamentsEntered"),
    overrideWins: getString("overrideWins"),
    overrideMatchesPlayed: getString("overrideMatchesPlayed"),
    overrideWinRate: getString("overrideWinRate"),
  };
}
