"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { AdminFormState } from "@/components/admin";
import { writeAuditEntry } from "@/lib/admin/audit";
import { requireSuper } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  ADMIN_ROLE_VALUES,
  inviteAdminSchema,
  updateAdminRoleSchema,
} from "@/lib/validation/user";
import type { AdminActionResult } from "../members/actions";

const uuidSchema = z.string().uuid("Invalid user ID.");

function mapZodFieldErrors(error: z.ZodError): Record<string, string[]> {
  const flat = error.flatten().fieldErrors as Record<
    string,
    string[] | undefined
  >;
  const result: Record<string, string[]> = {};
  for (const [key, messages] of Object.entries(flat)) {
    if (Array.isArray(messages) && messages.length > 0) {
      result[key] = messages;
    }
  }
  return result;
}

export async function inviteAdminUserAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const { supabase, userId } = await requireSuper();

  const rawEmail = formData.get("email");
  const rawDisplayName = formData.get("displayName");
  const rawRole = formData.get("role");

  const parsed = inviteAdminSchema.safeParse({
    email: typeof rawEmail === "string" ? rawEmail : "",
    displayName: typeof rawDisplayName === "string" ? rawDisplayName : "",
    role: typeof rawRole === "string" ? rawRole : "editor",
  });

  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: mapZodFieldErrors(parsed.error),
      message: "Please fix the highlighted fields.",
    };
  }

  const { email, displayName, role } = parsed.data;

  let invitedUserId: string;
  try {
    const adminClient = createAdminClient();
    const { data: inviteData, error: inviteError } =
      await adminClient.auth.admin.inviteUserByEmail(email, {
        data: { display_name: displayName },
      });

    if (inviteError || !inviteData.user) {
      return {
        status: "error",
        fieldErrors: {
          email: [
            inviteError?.message || "Could not send invitation email.",
          ],
        },
        message: "Invitation failed.",
      };
    }

    invitedUserId = inviteData.user.id;
  } catch (error) {
    return {
      status: "error",
      fieldErrors: {},
      message:
        error instanceof Error
          ? error.message
          : "Service role configuration is unavailable.",
    };
  }

  const { error: profileError } = await supabase.from("admin_profiles").insert({
    user_id: invitedUserId,
    display_name: displayName,
    role,
  });

  if (profileError) {
    if (profileError.code === "23505") {
      return {
        status: "error",
        fieldErrors: {
          email: ["This user already has an admin profile."],
        },
        message: "User is already an admin.",
      };
    }
    return {
      status: "error",
      fieldErrors: {},
      message: "Invited auth user, but could not create admin profile.",
    };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "create",
    entity: "admin_profiles",
    entityId: invitedUserId,
    details: { email, display_name: displayName, role },
  });

  revalidatePath("/admin/users");
  return {
    status: "success",
    fieldErrors: {},
    message: `Invitation sent to ${email} as ${role.replaceAll("_", " ")}.`,
  };
}

export async function updateAdminUserRoleAction(
  targetUserId: string,
  nextRole: (typeof ADMIN_ROLE_VALUES)[number],
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireSuper();

  const parsed = updateAdminRoleSchema.safeParse({
    userId: targetUserId,
    role: nextRole,
  });
  if (!parsed.success) {
    return { ok: false, message: "Invalid user or role." };
  }

  const { data: targetProfile } = await supabase
    .from("admin_profiles")
    .select("user_id,display_name,role")
    .eq("user_id", targetUserId)
    .maybeSingle();

  if (!targetProfile) {
    return { ok: false, message: "Admin profile not found." };
  }

  if (targetProfile.role === "super_admin" && nextRole !== "super_admin") {
    const { count } = await supabase
      .from("admin_profiles")
      .select("user_id", { count: "exact", head: true })
      .eq("role", "super_admin");

    if ((count ?? 0) <= 1) {
      return {
        ok: false,
        message: "Cannot demote the last remaining super admin.",
      };
    }
  }

  const { error } = await supabase
    .from("admin_profiles")
    .update({ role: nextRole })
    .eq("user_id", targetUserId);

  if (error) {
    return { ok: false, message: "Could not update user role." };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "status_change",
    entity: "admin_profiles",
    entityId: targetUserId,
    details: {
      display_name: targetProfile.display_name,
      from_role: targetProfile.role,
      to_role: nextRole,
    },
  });

  revalidatePath("/admin/users");
  return { ok: true, message: "Role updated." };
}

export async function removeAdminUserAction(
  targetUserId: string,
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireSuper();
  if (!uuidSchema.safeParse(targetUserId).success) {
    return { ok: false, message: "Invalid user ID." };
  }

  const { data: targetProfile } = await supabase
    .from("admin_profiles")
    .select("user_id,display_name,role")
    .eq("user_id", targetUserId)
    .maybeSingle();

  if (!targetProfile) {
    return { ok: false, message: "Admin profile not found." };
  }

  if (targetProfile.role === "super_admin") {
    const { count } = await supabase
      .from("admin_profiles")
      .select("user_id", { count: "exact", head: true })
      .eq("role", "super_admin");

    if ((count ?? 0) <= 1) {
      return {
        ok: false,
        message: "Cannot remove the last remaining super admin.",
      };
    }
  }

  if (targetUserId === userId) {
    return {
      ok: false,
      message: "You cannot remove your own active admin profile.",
    };
  }

  const { error } = await supabase
    .from("admin_profiles")
    .delete()
    .eq("user_id", targetUserId);

  if (error) {
    return { ok: false, message: "Could not remove admin user." };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "delete",
    entity: "admin_profiles",
    entityId: targetUserId,
    details: {
      display_name: targetProfile.display_name,
      role: targetProfile.role,
    },
  });

  revalidatePath("/admin/users");
  return { ok: true, message: "Admin access removed." };
}
