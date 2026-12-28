"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { AdminFormState } from "@/components/admin";
import { writeAuditEntry } from "@/lib/admin/audit";
import { requireAdmin, requireSuper } from "@/lib/auth";
import {
  APPLICATION_STATUS_VALUES,
  applicationReviewSchema,
} from "@/lib/validation/applicationReview";
import type { AdminActionResult } from "../members/actions";

const uuidSchema = z.string().uuid("Invalid application ID.");

export async function updateApplicationReviewAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const { supabase, userId } = await requireAdmin();

  const rawId = formData.get("id");
  const id = typeof rawId === "string" ? rawId.trim() : "";
  if (!uuidSchema.safeParse(id).success) {
    return {
      status: "error",
      fieldErrors: {},
      message: "Invalid application ID.",
    };
  }

  const rawStatus = formData.get("status");
  const rawNotes = formData.get("reviewerNotes");

  const parsed = applicationReviewSchema.safeParse({
    status: typeof rawStatus === "string" ? rawStatus : "",
    reviewerNotes: typeof rawNotes === "string" ? rawNotes : "",
  });

  if (!parsed.success) {
    const flat = parsed.error.flatten().fieldErrors as Record<
      string,
      string[] | undefined
    >;
    const fieldErrors: Record<string, string[]> = {};
    for (const [key, messages] of Object.entries(flat)) {
      if (Array.isArray(messages) && messages.length > 0) {
        fieldErrors[key] = messages;
      }
    }
    return {
      status: "error",
      fieldErrors,
      message: "Please fix the highlighted fields.",
    };
  }

  const { error } = await supabase
    .from("applications")
    .update({
      status: parsed.data.status,
      reviewer_notes: parsed.data.reviewerNotes,
      reviewed_by: userId,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return {
      status: "error",
      fieldErrors: {},
      message: "Could not save application review.",
    };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "status_change",
    entity: "applications",
    entityId: id,
    details: { status: parsed.data.status },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/applications");
  revalidatePath(`/admin/applications/${id}`);

  return {
    status: "success",
    fieldErrors: {},
    message: "Application review saved.",
  };
}

export async function quickApplicationStatusAction(
  id: string,
  status: (typeof APPLICATION_STATUS_VALUES)[number],
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireAdmin();
  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, message: "Invalid application ID." };
  }

  const { error } = await supabase
    .from("applications")
    .update({
      status,
      reviewed_by: userId,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return { ok: false, message: "Could not update status." };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "status_change",
    entity: "applications",
    entityId: id,
    details: { status },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/applications");
  revalidatePath(`/admin/applications/${id}`);

  return { ok: true, message: `Marked as ${status}.` };
}

export async function deleteApplicationAction(
  id: string,
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireSuper();
  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, message: "Invalid application ID." };
  }

  const { data: existing } = await supabase
    .from("applications")
    .select("gaming_username")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("applications").delete().eq("id", id);
  if (error) {
    return { ok: false, message: "Could not delete application." };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "delete",
    entity: "applications",
    entityId: id,
    details: { gaming_username: existing?.gaming_username ?? null },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/applications");
  return { ok: true, message: "Application deleted." };
}
