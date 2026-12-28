import { z } from "zod";
import { SLUG_REGEX } from "./member";

function optionalTrimmedString(max: number) {
  return z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer.`)
    .transform((value) => (value.length === 0 ? null : value))
    .nullable();
}

export const leaderSchema = z.object({
  alias: z
    .string()
    .trim()
    .min(2, "Alias must be at least 2 characters.")
    .max(50, "Alias must be 50 characters or fewer."),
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
  position: z
    .string()
    .trim()
    .min(2, "Position must be at least 2 characters.")
    .max(60, "Position must be 60 characters or fewer."),
  bio: optionalTrimmedString(1500),
  responsibilities: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Responsibility cannot be empty.")
        .max(160, "Each responsibility must be 160 characters or fewer."),
    )
    .max(20, "Maximum of 20 responsibilities allowed."),
  experience: optionalTrimmedString(1500),
  statement: optionalTrimmedString(500),
  memberId: z
    .union([z.string().trim().uuid("Select a valid member."), z.literal("")])
    .transform((value) => (value === "" ? null : value))
    .nullable(),
  sortOrder: z.coerce
    .number()
    .int("Sort order must be a whole number.")
    .min(0, "Sort order cannot be negative.")
    .max(9999, "Sort order must be 9999 or less."),
  isActive: z.boolean(),
});

export type LeaderInput = z.infer<typeof leaderSchema>;

export function parseLeaderFormData(formData: FormData) {
  const getString = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };
  const getBool = (key: string) =>
    formData.get(key) === "on" || formData.get(key) === "true";

  const responsibilities = formData
    .getAll("responsibilities")
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);

  return {
    alias: getString("alias"),
    slug: getString("slug"),
    fullName: getString("fullName"),
    position: getString("position"),
    bio: getString("bio"),
    responsibilities,
    experience: getString("experience"),
    statement: getString("statement"),
    memberId: getString("memberId"),
    sortOrder: getString("sortOrder") || "0",
    isActive: getBool("isActive"),
  };
}
