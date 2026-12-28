import { z } from "zod";

export const ADMIN_ROLE_VALUES = ["editor", "admin", "super_admin"] as const;

export const inviteAdminSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(160, "Email must be 160 characters or fewer.")
    .transform((value) => value.toLowerCase()),
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(60, "Display name must be 60 characters or fewer."),
  role: z.enum(ADMIN_ROLE_VALUES),
});

export const updateAdminRoleSchema = z.object({
  userId: z.string().uuid("Invalid user ID."),
  role: z.enum(ADMIN_ROLE_VALUES),
});

export type InviteAdminInput = z.infer<typeof inviteAdminSchema>;
