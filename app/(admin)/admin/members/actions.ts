"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import type { AdminFormState } from "@/components/admin";
import { writeAuditEntry } from "@/lib/admin/audit";
import { revalidateAdminEntity } from "@/lib/admin/revalidate";
import { removeAdminImage, uploadAdminImage } from "@/lib/admin/storage";
import { requireAdmin, requireStaff } from "@/lib/auth";
import type { Json } from "@/lib/supabase/types";
import {
  memberSchema,
  parseMemberFormData,
  SLUG_REGEX,
} from "@/lib/validation/member";

const uuidSchema = z.string().uuid("Invalid record ID.");

export type AdminActionResult =
  | { ok: true; message?: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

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

export async function checkMemberSlugAvailability(
  slug: string,
  excludeId?: string,
): Promise<boolean> {
  const { supabase } = await requireStaff();
  const clean = slug.trim().toLowerCase();
  if (!SLUG_REGEX.test(clean)) return false;

  let query = supabase
    .from("members")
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

export async function saveMemberAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const { profile, supabase, userId } = await requireStaff();

  const rawId = formData.get("id");
  const memberId = typeof rawId === "string" && rawId.trim() ? rawId.trim() : null;
  if (memberId && !uuidSchema.safeParse(memberId).success) {
    return {
      status: "error",
      fieldErrors: {},
      message: "Invalid member identifier.",
    };
  }

  const parsed = memberSchema.safeParse(parseMemberFormData(formData));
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
  if (memberId) {
    const { data: existing, error: existingErr } = await supabase
      .from("members")
      .select("id,avatar_url")
      .eq("id", memberId)
      .maybeSingle();
    if (existingErr || !existing) {
      return {
        status: "error",
        fieldErrors: {},
        message: "Member could not be found.",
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
            error instanceof Error
              ? error.message
              : "Avatar upload failed.",
          ],
        },
        message: "Avatar upload failed.",
      };
    }
  }

  if (data.isGamerOfMonth) {
    let clearQuery = supabase
      .from("members")
      .update({ is_gamer_of_month: false })
      .eq("is_gamer_of_month", true);
    if (memberId) {
      clearQuery = clearQuery.neq("id", memberId);
    }
    const { error: clearErr } = await clearQuery;
    if (clearErr) {
      if (uploadedNewUrl) {
        await removeAdminImage(supabase, "avatars", uploadedNewUrl).catch(() => {});
      }
      return {
        status: "error",
        fieldErrors: {},
        message: "Could not update existing Gamer of the Month.",
      };
    }
  }

  const socialLinksPayload: Record<string, string> = {};
  if (data.socialLinks.instagram) socialLinksPayload.instagram = data.socialLinks.instagram;
  if (data.socialLinks.tiktok) socialLinksPayload.tiktok = data.socialLinks.tiktok;
  if (data.socialLinks.youtube) socialLinksPayload.youtube = data.socialLinks.youtube;
  if (data.socialLinks.whatsapp) socialLinksPayload.whatsapp = data.socialLinks.whatsapp;

  const rowPayload = {
    username: data.username,
    slug: data.slug,
    full_name: data.fullName,
    avatar_url: nextAvatarUrl,
    clan_role: data.clanRole,
    bio: data.bio,
    playstyle: data.playstyle,
    favorite_formation: data.favoriteFormation,
    efootball_id: data.efootballId,
    show_game_id: data.showGameId,
    device: data.device,
    team_strength: data.teamStrength,
    division: data.division,
    social_links: socialLinksPayload as Json,
    status: data.status,
    is_featured: data.isFeatured,
    is_verified: data.isVerified,
    is_gamer_of_month: data.isGamerOfMonth,
    joined_at: data.joinedAt,
    sort_order: data.sortOrder,
  };

  let savedId = memberId;

  if (memberId) {
    const { error: updateErr } = await supabase
      .from("members")
      .update(rowPayload)
      .eq("id", memberId);

    if (updateErr) {
      if (uploadedNewUrl) {
        await removeAdminImage(supabase, "avatars", uploadedNewUrl).catch(() => {});
      }
      if (updateErr.code === "23505") {
        const msg: Record<string, string[]> = updateErr.message.includes(
          "username",
        )
          ? { username: ["This username is already taken."] }
          : { slug: ["This slug is already in use."] };
        return {
          status: "error",
          fieldErrors: msg,
          message: "Username or slug already exists.",
        };
      }
      return {
        status: "error",
        fieldErrors: {},
        message: "Could not save member changes.",
      };
    }
  } else {
    const { data: inserted, error: insertErr } = await supabase
      .from("members")
      .insert(rowPayload)
      .select("id")
      .single();

    if (insertErr || !inserted) {
      if (uploadedNewUrl) {
        await removeAdminImage(supabase, "avatars", uploadedNewUrl).catch(() => {});
      }
      if (insertErr?.code === "23505") {
        const msg: Record<string, string[]> = insertErr.message.includes(
          "username",
        )
          ? { username: ["This username is already taken."] }
          : { slug: ["This slug is already in use."] };
        return {
          status: "error",
          fieldErrors: msg,
          message: "Username or slug already exists.",
        };
      }
      return {
        status: "error",
        fieldErrors: {},
        message: "Could not create member.",
      };
    }
    savedId = inserted.id;
  }

  if (savedId) {
    await supabase.from("member_achievements").delete().eq("member_id", savedId);
    if (data.achievementIds.length > 0) {
      const links = data.achievementIds.map((achievementId) => ({
        member_id: savedId,
        achievement_id: achievementId,
      }));
      await supabase.from("member_achievements").insert(links);
    }

    if ((uploadedNewUrl || removeAvatar) && existingAvatarUrl && existingAvatarUrl !== nextAvatarUrl) {
      await removeAdminImage(supabase, "avatars", existingAvatarUrl).catch(() => {});
    }

    const rawAppId = formData.get("sourceApplicationId");
    const sourceAppId =
      typeof rawAppId === "string" && uuidSchema.safeParse(rawAppId).success
        ? rawAppId
        : null;

    if (
      sourceAppId &&
      !memberId &&
      (profile.role === "admin" || profile.role === "super_admin")
    ) {
      const { data: appRow } = await supabase
        .from("applications")
        .select("reviewer_notes")
        .eq("id", sourceAppId)
        .maybeSingle();

      const noteLine = `Converted to member ${data.username} (${savedId})`;
      const nextNotes = appRow?.reviewer_notes
        ? `${appRow.reviewer_notes}\n${noteLine}`
        : noteLine;

      await supabase
        .from("applications")
        .update({
          status: "accepted",
          reviewer_notes: nextNotes,
          reviewed_by: userId,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", sourceAppId);

      await writeAuditEntry(supabase, {
        actorId: userId,
        action: "status_change",
        entity: "applications",
        entityId: sourceAppId,
        details: { status: "accepted", converted_member_id: savedId },
      });
    }

    await writeAuditEntry(supabase, {
      actorId: userId,
      action: memberId ? "update" : "create",
      entity: "members",
      entityId: savedId,
      details: {
        username: data.username,
        slug: data.slug,
        status: data.status,
      },
    });
  }

  revalidateAdminEntity("members");

  if (!memberId) {
    redirect("/admin/members?saved=created");
  }

  return {
    status: "success",
    fieldErrors: {},
    message: "Member updated.",
  };
}

export async function toggleMemberStatusAction(
  id: string,
  nextStatus: "active" | "inactive",
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireStaff();
  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, message: "Invalid member ID." };
  }

  const { error } = await supabase
    .from("members")
    .update({ status: nextStatus })
    .eq("id", id);

  if (error) {
    return { ok: false, message: "Could not update member status." };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "status_change",
    entity: "members",
    entityId: id,
    details: { status: nextStatus },
  });

  revalidateAdminEntity("members");
  return {
    ok: true,
    message:
      nextStatus === "active" ? "Member reactivated." : "Member deactivated.",
  };
}

export async function toggleMemberFlagAction(
  id: string,
  field: "is_featured" | "is_verified" | "is_gamer_of_month",
  value: boolean,
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireStaff();
  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, message: "Invalid member ID." };
  }

  if (field === "is_gamer_of_month" && value) {
    const { error: clearErr } = await supabase
      .from("members")
      .update({ is_gamer_of_month: false })
      .eq("is_gamer_of_month", true)
      .neq("id", id);

    if (clearErr) {
      return {
        ok: false,
        message: "Could not clear previous Gamer of the Month.",
      };
    }
  }

  const updatePayload =
    field === "is_featured"
      ? { is_featured: value }
      : field === "is_verified"
        ? { is_verified: value }
        : { is_gamer_of_month: value };

  const { error } = await supabase
    .from("members")
    .update(updatePayload)
    .eq("id", id);

  if (error) {
    return { ok: false, message: "Could not update member flag." };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "update",
    entity: "members",
    entityId: id,
    details: { [field]: value },
  });

  revalidateAdminEntity("members");
  return { ok: true, message: "Member updated." };
}

export async function reorderMemberAction(
  id: string,
  direction: "up" | "down",
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireStaff();
  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, message: "Invalid member ID." };
  }

  const { data: rows, error } = await supabase
    .from("members")
    .select("id,sort_order")
    .order("sort_order", { ascending: true })
    .order("username", { ascending: true });

  if (error || !rows) {
    return { ok: false, message: "Could not load member order." };
  }

  const index = rows.findIndex((row) => row.id === id);
  if (index === -1) return { ok: false, message: "Member not found." };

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
    supabase.from("members").update({ sort_order: swapOrder }).eq("id", current.id),
    supabase.from("members").update({ sort_order: currentOrder }).eq("id", swap.id),
  ]);

  if (resA.error || resB.error) {
    return { ok: false, message: "Could not reorder members." };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "reorder",
    entity: "members",
    entityId: id,
    details: { direction, swapped_with: swap.id },
  });

  revalidateAdminEntity("members");
  return { ok: true, message: "Order updated." };
}

export async function bulkDeactivateMembersAction(
  ids: string[],
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireStaff();
  const validIds = ids.filter((id) => uuidSchema.safeParse(id).success);
  if (validIds.length === 0) {
    return { ok: false, message: "Select at least one member." };
  }

  const { error } = await supabase
    .from("members")
    .update({ status: "inactive" })
    .in("id", validIds);

  if (error) {
    return { ok: false, message: "Could not deactivate selected members." };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "status_change",
    entity: "members",
    details: { status: "inactive", count: validIds.length, ids: validIds },
  });

  revalidateAdminEntity("members");
  return {
    ok: true,
    message: `${validIds.length} member(s) deactivated.`,
  };
}

export async function deleteMemberAction(id: string): Promise<AdminActionResult> {
  const { supabase, userId } = await requireAdmin();
  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, message: "Invalid member ID." };
  }

  const { data: existing } = await supabase
    .from("members")
    .select("username,avatar_url")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("members").delete().eq("id", id);
  if (error) {
    return { ok: false, message: "Could not delete member." };
  }

  if (existing?.avatar_url) {
    await removeAdminImage(supabase, "avatars", existing.avatar_url).catch(() => {});
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "delete",
    entity: "members",
    entityId: id,
    details: { username: existing?.username ?? null },
  });

  revalidateAdminEntity("members");
  return { ok: true, message: "Member deleted." };
}
