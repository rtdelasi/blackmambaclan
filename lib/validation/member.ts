import { z } from "zod";

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const PLAYSTYLE_VALUES = [
  "possession",
  "quick_counter",
  "long_ball_counter",
  "out_wide",
  "long_ball",
] as const;

export const MEMBER_STATUS_VALUES = ["active", "inactive", "alumni"] as const;

function optionalTrimmedString(max: number) {
  return z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer.`)
    .transform((value) => (value.length === 0 ? null : value))
    .nullable();
}

function optionalSocialLink(max: number) {
  return z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer.`)
    .refine(
      (value) => {
        if (!value) return true;
        if (!value.includes("://")) return true;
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

export const memberSchema = z.object({
  username: z
    .string()
    .trim()
    .min(2, "Username must be at least 2 characters.")
    .max(40, "Username must be 40 characters or fewer."),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters.")
    .max(60, "Slug must be 60 characters or fewer.")
    .regex(
      SLUG_REGEX,
      "Slug may only contain lowercase letters, numbers, and single hyphens.",
    ),
  fullName: optionalTrimmedString(80),
  clanRole: optionalTrimmedString(60),
  bio: optionalTrimmedString(1500),
  playstyle: z
    .union([z.enum(PLAYSTYLE_VALUES), z.literal("")])
    .transform((value) => (value === "" ? null : value))
    .nullable(),
  favoriteFormation: optionalTrimmedString(20),
  efootballId: optionalTrimmedString(40),
  showGameId: z.boolean(),
  device: optionalTrimmedString(80),
  teamStrength: z
    .union([z.string().trim(), z.number()])
    .transform((value) => {
      if (value === "" || value === null || value === undefined) return null;
      const parsed = typeof value === "number" ? value : Number(value);
      return Number.isFinite(parsed) ? parsed : Number.NaN;
    })
    .refine(
      (value) =>
        value === null ||
        (Number.isInteger(value) && value >= 0 && value <= 5000),
      { message: "Team strength must be a whole number between 0 and 5000." },
    ),
  division: optionalTrimmedString(40),
  socialLinks: z.object({
    instagram: optionalSocialLink(160),
    tiktok: optionalSocialLink(160),
    youtube: optionalSocialLink(200),
    whatsapp: optionalSocialLink(40),
  }),
  status: z.enum(MEMBER_STATUS_VALUES),
  isFeatured: z.boolean(),
  isVerified: z.boolean(),
  isGamerOfMonth: z.boolean(),
  joinedAt: z
    .string()
    .trim()
    .refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), {
      message: "Joined date must use YYYY-MM-DD format.",
    })
    .transform((value) => (value === "" ? null : value)),
  sortOrder: z.coerce
    .number()
    .int("Sort order must be a whole number.")
    .min(0, "Sort order cannot be negative.")
    .max(9999, "Sort order must be 9999 or less."),
  achievementIds: z.array(z.string().uuid("Invalid achievement ID.")),
});

export type MemberInput = z.infer<typeof memberSchema>;

export function parseMemberFormData(formData: FormData) {
  const getString = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };
  const getBool = (key: string) => formData.get(key) === "on" || formData.get(key) === "true";

  return {
    username: getString("username"),
    slug: getString("slug"),
    fullName: getString("fullName"),
    clanRole: getString("clanRole"),
    bio: getString("bio"),
    playstyle: getString("playstyle"),
    favoriteFormation: getString("favoriteFormation"),
    efootballId: getString("efootballId"),
    showGameId: getBool("showGameId"),
    device: getString("device"),
    teamStrength: getString("teamStrength"),
    division: getString("division"),
    socialLinks: {
      instagram: getString("socialInstagram"),
      tiktok: getString("socialTiktok"),
      youtube: getString("socialYoutube"),
      whatsapp: getString("socialWhatsapp"),
    },
    status: getString("status") || "active",
    isFeatured: getBool("isFeatured"),
    isVerified: getBool("isVerified"),
    isGamerOfMonth: getBool("isGamerOfMonth"),
    joinedAt: getString("joinedAt"),
    sortOrder: getString("sortOrder") || "0",
    achievementIds: formData
      .getAll("achievementIds")
      .filter((value): value is string => typeof value === "string" && value.length > 0),
  };
}
