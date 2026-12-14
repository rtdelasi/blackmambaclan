import { z } from "zod";

export const COMPETITIVE_LEVELS = [
  "casual",
  "intermediate",
  "competitive",
  "elite",
] as const;

export const APPLICATION_PLAYSTYLES = [
  "possession",
  "quick_counter",
  "long_ball_counter",
  "out_wide",
  "long_ball",
] as const;

function limitedText(minimum: number, maximum: number, label: string) {
  return z.string().trim().superRefine((value, context) => {
    const length = Array.from(value).length;

    if (length < minimum) {
      context.addIssue({
        code: "custom",
        message: `${label} must be at least ${minimum} characters.`,
      });
    }

    if (length > maximum) {
      context.addIssue({
        code: "custom",
        message: `${label} must be no more than ${maximum} characters.`,
      });
    }
  });
}

function optionalText() {
  return z
    .string()
    .trim()
    .optional()
    .transform((value) => (value === "" ? undefined : value));
}

function optionalLimitedText(maximum: number, label: string) {
  return limitedText(0, maximum, label)
    .optional()
    .transform((value) => (value === "" ? undefined : value));
}

export const applicationSchema = z.object({
  gamingUsername: limitedText(2, 40, "Gaming username"),
  efootballId: optionalText(),
  contactWhatsapp: limitedText(7, 20, "WhatsApp number"),
  contactEmail: z
    .union([
      z.string().trim().email("Enter a valid email address."),
      z.literal(""),
    ])
    .optional()
    .transform((value) => (value === "" ? undefined : value)),
  country: optionalText(),
  competitiveLevel: z
    .union([z.enum(COMPETITIVE_LEVELS), z.literal("")])
    .pipe(z.enum(COMPETITIVE_LEVELS, { error: "Select a competitive level." })),
  division: optionalText(),
  teamStrength: z.number().int().min(0).max(5000).optional(),
  preferredPlaystyle: z
    .union([z.enum(APPLICATION_PLAYSTYLES), z.literal("")])
    .optional()
    .transform((value) => (value === "" ? undefined : value)),
  preferredFormation: optionalText(),
  experience: optionalLimitedText(1500, "Experience"),
  whyJoin: optionalLimitedText(1500, "Why you want to join"),
  extraInfo: optionalLimitedText(1500, "Additional information"),
  consentToContact: z
    .boolean()
    .refine((value) => value, "Confirm that the clan may contact you."),
});

export type ApplicationInput = z.input<typeof applicationSchema>;
export type ApplicationData = z.infer<typeof applicationSchema>;
export type ApplicationField = keyof ApplicationInput;
export type ApplicationFieldErrors = Partial<
  Record<ApplicationField | "_form", string>
>;
export type ApplicationActionResult =
  | { ok: true }
  | { ok: false; fieldErrors: ApplicationFieldErrors };
