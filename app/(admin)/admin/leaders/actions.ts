"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import type { AdminFormState } from "@/components/admin";
import { writeAuditEntry } from "@/lib/admin/audit";
import { revalidateAdminEntity } from "@/lib/admin/revalidate";
import { removeAdminImage, uploadAdminImage } from "@/lib/admin/storage";
import { requireAdmin, requireStaff } from "@/lib/auth";
import {
  leaderSchema,
  parseLeaderFormData,
} from "@/lib/validation/leader";
import { SLUG_REGEX } from "@/lib/validation/member";
import type { AdminActionResult } from "../members/actions";

const uuidSchema = z.string().uuid("Invalid record ID.");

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

export async function checkLeaderSlugAvailability(
  slug: string,
  excludeId?: string,
): Promise<boolean> {
  const { supabase } = await requireStaff();
  const clean = slug.trim().toLowerCase();
  if (!SLUG_REGEX.test(clean)) return false;

  let query = supabase
    .from("leaders")
    .select("id")
    .eq("slug", clean)
    .limit(1);

  if (excludeId && uuidSchema.safeParse(excludeId).success) {
    query = query.neq("id", excludeId);
  }

  const { data, error } = await query;
  if (error) return false;
  return (data?.length ?? 0) === 0;
}

export async function saveLeaderAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const { supabase, userId } = await requireStaff();

  const rawId = formData.get("id");
  const leaderId =
    typeof rawId === "string" && rawId.trim() ? rawId.trim() : null;
  if (leaderId && !uuidSchema.safeParse(leaderId).success) {
    return {
      status: "error",
      fieldErrors: {},
      message: "Invalid leader identifier.",
    };
  }

  const parsed = leaderSchema.safeParse(parseLeaderFormData(formData));
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: mapZodFieldErrors(parsed.error),
      message: "Please fix the highlighted fields.",
    };
  }

  const data = parsed.data;
  const removeAvatar = formData.get("removeAvatar") === "true";
  const avatarEntry = formData.get("avatar");
  const avatarFile =
    avatarEntry instanceof File && avatarEntry.size > 0 ? avatarEntry : null;

  let existingAvatarUrl: string | null = null;
  if (leaderId) {
    const { data: existing, error: existingErr } = await supabase
      .from("leaders")
      .select("id,avatar_url")
      .eq("id", leaderId)
      .maybeSingle();
    if (existingErr || !existing) {
      return {
        status: "error",
        fieldErrors: {},
        message: "Leader could not be found.",
      };
    }
    existingAvatarUrl = existing.avatar_url;
  }

  let nextAvatarUrl = removeAvatar ? null : existingAvatarUrl;
  let uploadedNewUrl: string | null = null;

  if (avatarFile) {
    try {
      const uploaded = await uploadAdminImage(supabase, "avatars", avatarFile);
      nextAvatarUrl = uploaded.url;
      uploadedNewUrl = uploaded.url;
    } catch (error) {
      return {
        status: "error",
        fieldErrors: {
          avatar: [
            error instanceof Error ? error.message : "Avatar upload failed.",
          ],
        },
        message: "Avatar upload failed.",
      };
    }
  }

  const rowPayload = {
    alias: data.alias,
    slug: data.slug,
    full_name: data.fullName,
    avatar_url: nextAvatarUrl,
    position: data.position,
    bio: data.bio,
    responsibilities: data.responsibilities,
    experience: data.experience,
    statement: data.statement,
    member_id: data.memberId,
    sort_order: data.sortOrder,
    is_active: data.isActive,
  };

  let savedId = leaderId;

  if (leaderId) {
    const { error: updateErr } = await supabase
      .from("leaders")
      .update(rowPayload)
      .eq("id", leaderId);

    if (updateErr) {
      if (uploadedNewUrl) {
        await removeAdminImage(supabase, "avatars", uploadedNewUrl).catch(
          () => {},
        );
      }
      if (updateErr.code === "23505") {
        return {
          status: "error",
          fieldErrors: { slug: ["This slug is already in use."] },
          message: "Slug already exists.",
        };
      }
      return {
        status: "error",
        fieldErrors: {},
        message: "Could not save leader changes.",
      };
    }
  } else {
    const { data: inserted, error: insertErr } = await supabase
      .from("leaders")
      .insert(rowPayload)
      .select("id")
      .single();

    if (insertErr || !inserted) {
      if (uploadedNewUrl) {
        await removeAdminImage(supabase, "avatars", uploadedNewUrl).catch(
          () => {},
        );
      }
      if (insertErr?.code === "23505") {
        return {
          status: "error",
          fieldErrors: { slug: ["This slug is already in use."] },
          message: "Slug already exists.",
        };
      }
      return {
        status: "error",
        fieldErrors: {},
        message: "Could not create leader.",
      };
    }
    savedId = inserted.id;
  }

  if (
    (uploadedNewUrl || removeAvatar) &&
    existingAvatarUrl &&
    existingAvatarUrl !== nextAvatarUrl
  ) {
    await removeAdminImage(supabase, "avatars", existingAvatarUrl).catch(
      () => {},
    );
  }

  if (savedId) {
    await writeAuditEntry(supabase, {
      actorId: userId,
      action: leaderId ? "update" : "create",
      entity: "leaders",
      entityId: savedId,
      details: {
        alias: data.alias,
        position: data.position,
        is_active: data.isActive,
      },
    });
  }

  revalidateAdminEntity("leaders");

  if (!leaderId) {
    redirect("/admin/leaders?saved=created");
  }

  return {
    status: "success",
    fieldErrors: {},
    message: "Leader updated.",
  };
}

export async function toggleLeaderActiveAction(
  id: string,
  isActive: boolean,
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireStaff();
  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, message: "Invalid leader ID." };
  }

  const { error } = await supabase
    .from("leaders")
    .update({ is_active: isActive })
    .eq("id", id);

  if (error) {
    return { ok: false, message: "Could not update leader status." };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "status_change",
    entity: "leaders",
    entityId: id,
    details: { is_active: isActive },
  });

  revalidateAdminEntity("leaders");
  return {
    ok: true,
    message: isActive ? "Leader activated." : "Leader deactivated.",
  };
}

export async function reorderLeaderAction(
  id: string,
  direction: "up" | "down",
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireStaff();
  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, message: "Invalid leader ID." };
  }

  const { data: rows, error } = await supabase
    .from("leaders")
    .select("id,sort_order")
    .order("sort_order", { ascending: true })
    .order("alias", { ascending: true });

  if (error || !rows) {
    return { ok: false, message: "Could not load leader order." };
  }

  const index = rows.findIndex((row) => row.id === id);
  if (index === -1) return { ok: false, message: "Leader not found." };

  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= rows.length) {
    return { ok: true };
  }

  const current = rows[index];
  const swap = rows[targetIndex];
  const currentOrder =
    current.sort_order === swap.sort_order ? index : current.sort_order;
  const swapOrder =
    current.sort_order === swap.sort_order ? targetIndex : swap.sort_order;

  const [resA, resB] = await Promise.all([
    supabase
      .from("leaders")
      .update({ sort_order: swapOrder })
      .eq("id", current.id),
    supabase
      .from("leaders")
      .update({ sort_order: currentOrder })
      .eq("id", swap.id),
  ]);

  if (resA.error || resB.error) {
    return { ok: false, message: "Could not reorder leaders." };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "reorder",
    entity: "leaders",
    entityId: id,
    details: { direction, swapped_with: swap.id },
  });

  revalidateAdminEntity("leaders");
  return { ok: true, message: "Leader order updated." };
}

export async function deleteLeaderAction(
  id: string,
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireAdmin();
  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, message: "Invalid leader ID." };
  }

  const { data: existing } = await supabase
    .from("leaders")
    .select("alias,avatar_url")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("leaders").delete().eq("id", id);
  if (error) {
    return { ok: false, message: "Could not delete leader." };
  }

  if (existing?.avatar_url) {
    await removeAdminImage(supabase, "avatars", existing.avatar_url).catch(
      () => {},
    );
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "delete",
    entity: "leaders",
    entityId: id,
    details: { alias: existing?.alias ?? null },
  });

  revalidateAdminEntity("leaders");
  return { ok: true, message: "Leader deleted." };
}
