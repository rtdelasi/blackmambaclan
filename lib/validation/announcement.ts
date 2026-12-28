import { z } from "zod";
import { SLUG_REGEX } from "./member";

export const announcementSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(140, "Title must be 140 characters or fewer."),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters.")
    .max(80, "Slug must be 80 characters or fewer.")
    .regex(
      SLUG_REGEX,
      "Slug may only contain lowercase letters, numbers, and single hyphens.",
    ),
  excerpt: z
    .string()
    .trim()
    .max(300, "Excerpt must be 300 characters or fewer.")
    .transform((value) => (value.length === 0 ? null : value))
    .nullable(),
  body: z
    .string()
    .trim()
    .min(10, "Body must be at least 10 characters.")
    .max(20000, "Body must be 20,000 characters or fewer."),
  isPinned: z.boolean(),
  isPublished: z.boolean(),
  publishAt: z
    .string()
    .trim()
    .transform((value) => {
      if (!value) return null;
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? "INVALID_DATE" : date.toISOString();
    })
    .refine((value) => value !== "INVALID_DATE", {
      message: "Enter a valid publish date and time.",
    }),
});

export function parseAnnouncementFormData(formData: FormData) {
  const getString = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };
  const getBool = (key: string) =>
    formData.get(key) === "on" || formData.get(key) === "true";

  return {
    title: getString("title"),
    slug: getString("slug"),
    excerpt: getString("excerpt"),
    body: getString("body"),
    isPinned: getBool("isPinned"),
    isPublished: getBool("isPublished"),
    publishAt: getString("publishAt"),
  };
}
