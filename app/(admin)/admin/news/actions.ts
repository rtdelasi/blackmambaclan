"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import type { AdminFormState } from "@/components/admin";
import { writeAuditEntry } from "@/lib/admin/audit";
import { revalidateAdminEntity } from "@/lib/admin/revalidate";
import { removeAdminImage, uploadAdminImage } from "@/lib/admin/storage";
import { requireAdmin, requireStaff } from "@/lib/auth";
import {
  announcementSchema,
  parseAnnouncementFormData,
} from "@/lib/validation/announcement";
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

export async function checkAnnouncementSlugAvailability(
  slug: string,
  excludeId?: string,
): Promise<boolean> {
  const { supabase } = await requireStaff();
  const clean = slug.trim().toLowerCase();
  if (!SLUG_REGEX.test(clean)) return false;

  let query = supabase
    .from("announcements")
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

export async function saveAnnouncementAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const { supabase, userId } = await requireStaff();

  const rawId = formData.get("id");
  const announcementId =
    typeof rawId === "string" && rawId.trim() ? rawId.trim() : null;
  if (announcementId && !uuidSchema.safeParse(announcementId).success) {
    return {
      status: "error",
      fieldErrors: {},
      message: "Invalid announcement identifier.",
    };
  }

  const parsed = announcementSchema.safeParse(
    parseAnnouncementFormData(formData),
  );
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: mapZodFieldErrors(parsed.error),
      message: "Please fix the highlighted fields.",
    };
  }

  const data = parsed.data;
  const removeCover = formData.get("removeCover") === "true";
  const coverEntry = formData.get("cover");
  const coverFile =
    coverEntry instanceof File && coverEntry.size > 0 ? coverEntry : null;

  let existingCoverUrl: string | null = null;
  if (announcementId) {
    const { data: existing, error: existingErr } = await supabase
      .from("announcements")
      .select("id,cover_url")
      .eq("id", announcementId)
      .maybeSingle();
    if (existingErr || !existing) {
      return {
        status: "error",
        fieldErrors: {},
        message: "Announcement could not be found.",
      };
    }
    existingCoverUrl = existing.cover_url;
  }

  let nextCoverUrl = removeCover ? null : existingCoverUrl;
  let uploadedNewUrl: string | null = null;

  if (coverFile) {
    try {
      const uploaded = await uploadAdminImage(supabase, "media", coverFile);
      nextCoverUrl = uploaded.url;
      uploadedNewUrl = uploaded.url;
    } catch (error) {
      return {
        status: "error",
        fieldErrors: {
          cover: [
            error instanceof Error ? error.message : "Cover upload failed.",
          ],
        },
        message: "Cover upload failed.",
      };
    }
  }

  const rowPayload = {
    title: data.title,
    slug: data.slug,
    excerpt: data.excerpt,
    body: data.body,
    cover_url: nextCoverUrl,
    is_pinned: data.isPinned,
    is_published: data.isPublished,
    publish_at: data.publishAt,
  };

  let savedId = announcementId;

  if (announcementId) {
    const { error: updateErr } = await supabase
      .from("announcements")
      .update(rowPayload)
      .eq("id", announcementId);

    if (updateErr) {
      if (uploadedNewUrl) {
        await removeAdminImage(supabase, "media", uploadedNewUrl).catch(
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
        message: "Could not save announcement.",
      };
    }
  } else {
    const { data: inserted, error: insertErr } = await supabase
      .from("announcements")
      .insert({ ...rowPayload, author_id: userId })
      .select("id")
      .single();

    if (insertErr || !inserted) {
      if (uploadedNewUrl) {
        await removeAdminImage(supabase, "media", uploadedNewUrl).catch(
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
        message: "Could not create announcement.",
      };
    }
    savedId = inserted.id;
  }

  if (
    (uploadedNewUrl || removeCover) &&
    existingCoverUrl &&
    existingCoverUrl !== nextCoverUrl
  ) {
    await removeAdminImage(supabase, "media", existingCoverUrl).catch(
      () => {},
    );
  }

  if (savedId) {
    await writeAuditEntry(supabase, {
      actorId: userId,
      action: announcementId ? "update" : "create",
      entity: "announcements",
      entityId: savedId,
      details: {
        title: data.title,
        is_published: data.isPublished,
        is_pinned: data.isPinned,
        publish_at: data.publishAt,
      },
    });
  }

  revalidateAdminEntity("announcements");

  if (!announcementId) {
    redirect("/admin/news?saved=created");
  }

  return {
    status: "success",
    fieldErrors: {},
    message: "Announcement updated.",
  };
}

export async function toggleAnnouncementFlagAction(
  id: string,
  field: "is_published" | "is_pinned",
  value: boolean,
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireStaff();
  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, message: "Invalid announcement ID." };
  }

  const updatePayload =
    field === "is_published" ? { is_published: value } : { is_pinned: value };

  const { error } = await supabase
    .from("announcements")
    .update(updatePayload)
    .eq("id", id);

  if (error) {
    return { ok: false, message: "Could not update announcement." };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "update",
    entity: "announcements",
    entityId: id,
    details: { [field]: value },
  });

  revalidateAdminEntity("announcements");
  return { ok: true, message: "Announcement updated." };
}

export async function deleteAnnouncementAction(
  id: string,
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireAdmin();
  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, message: "Invalid announcement ID." };
  }

  const { data: existing } = await supabase
    .from("announcements")
    .select("title,cover_url")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) {
    return { ok: false, message: "Could not delete announcement." };
  }

  if (existing?.cover_url) {
    await removeAdminImage(supabase, "media", existing.cover_url).catch(
      () => {},
    );
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "delete",
    entity: "announcements",
    entityId: id,
    details: { title: existing?.title ?? null },
  });

  revalidateAdminEntity("announcements");
  return { ok: true, message: "Announcement deleted." };
}
