import { z } from "zod";

export const APPLICATION_STATUS_VALUES = [
  "new",
  "reviewing",
  "accepted",
  "waitlisted",
  "rejected",
] as const;

export const applicationReviewSchema = z.object({
  status: z.enum(APPLICATION_STATUS_VALUES),
  reviewerNotes: z
    .string()
    .trim()
    .max(2000, "Reviewer notes must be 2000 characters or fewer.")
    .transform((value) => (value.length === 0 ? null : value))
    .nullable(),
});

export type ApplicationReviewInput = z.infer<typeof applicationReviewSchema>;
