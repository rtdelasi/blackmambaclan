import { z } from "zod";
import { SLUG_REGEX } from "./member";

export const ACHIEVEMENT_CATEGORY_VALUES = [
  "clan",
  "individual",
  "milestone",
  "award",
] as const;

function optionalTrimmedString(max: number) {
  return z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer.`)
    .transform((value) => (value.length === 0 ? null : value))
    .nullable();
}

function optionalIsoDate() {
  return z
    .string()
    .trim()
    .refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), {
      message: "Date must use YYYY-MM-DD format.",
    })
    .transform((value) => (value === "" ? null : value));
}

export const achievementSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(120, "Title must be 120 characters or fewer."),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters.")
    .max(80, "Slug must be 80 characters or fewer.")
    .regex(
      SLUG_REGEX,
      "Slug may only contain lowercase letters, numbers, and single hyphens.",
    ),
  description: optionalTrimmedString(1500),
  achievedOn: optionalIsoDate(),
  category: z.enum(ACHIEVEMENT_CATEGORY_VALUES),
  tournamentId: z
    .union([z.string().trim().uuid("Select a valid tournament."), z.literal("")])
    .transform((value) => (value === "" ? null : value))
    .nullable(),
  isFeatured: z.boolean(),
  isPublished: z.boolean(),
  memberIds: z.array(z.string().uuid("Invalid member ID.")),
});

export const tournamentSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters.")
      .max(120, "Name must be 120 characters or fewer."),
    slug: z
      .string()
      .trim()
      .min(2, "Slug must be at least 2 characters.")
      .max(80, "Slug must be 80 characters or fewer.")
      .regex(
        SLUG_REGEX,
        "Slug may only contain lowercase letters, numbers, and single hyphens.",
      ),
    organizer: optionalTrimmedString(100),
    startsOn: optionalIsoDate(),
    endsOn: optionalIsoDate(),
    result: optionalTrimmedString(80),
    description: optionalTrimmedString(1500),
    isPublished: z.boolean(),
  })
  .refine(
    (data) => !data.startsOn || !data.endsOn || data.endsOn >= data.startsOn,
    {
      message: "End date cannot be earlier than start date.",
      path: ["endsOn"],
    },
  );

export function parseAchievementFormData(formData: FormData) {
  const getString = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };
  const getBool = (key: string) =>
    formData.get(key) === "on" || formData.get(key) === "true";

  return {
    title: getString("title"),
    slug: getString("slug"),
    description: getString("description"),
    achievedOn: getString("achievedOn"),
    category: getString("category") || "clan",
    tournamentId: getString("tournamentId"),
    isFeatured: getBool("isFeatured"),
    isPublished: getBool("isPublished"),
    memberIds: formData
      .getAll("memberIds")
      .filter((value): value is string => typeof value === "string" && value.length > 0),
  };
}

export function parseTournamentFormData(formData: FormData) {
  const getString = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };
  const getBool = (key: string) =>
    formData.get(key) === "on" || formData.get(key) === "true";

  return {
    name: getString("name"),
    slug: getString("slug"),
    organizer: getString("organizer"),
    startsOn: getString("startsOn"),
    endsOn: getString("endsOn"),
    result: getString("result"),
    description: getString("description"),
    isPublished: getBool("isPublished"),
  };
}
