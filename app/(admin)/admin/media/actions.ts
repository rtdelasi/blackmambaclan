"use server";

import { z } from "zod";
import type { AdminFormState } from "@/components/admin";
import { writeAuditEntry } from "@/lib/admin/audit";
import { revalidateAdminEntity } from "@/lib/admin/revalidate";
import { removeAdminImage, uploadAdminImage } from "@/lib/admin/storage";
import { requireAdmin, requireStaff } from "@/lib/auth";
import {
  mediaImageBatchSchema,
  mediaUpdateSchema,
  mediaVideoSchema,
  mediaVideoUrlSchema,
  parseMediaTags,
} from "@/lib/validation/media";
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

function getFormString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function getFormBool(formData: FormData, key: string) {
  return formData.get(key) === "on" || formData.get(key) === "true";
}

function titleFromFilename(filename: string) {
  const base = filename.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
  return base.length >= 2 ? base.slice(0, 120) : "Clan Media";
}

export async function uploadMediaImagesAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const { supabase, userId } = await requireStaff();

  const files = formData
    .getAll("files")
    .filter((item): item is File => item instanceof File && item.size > 0);

  if (files.length === 0) {
    return {
      status: "error",
      fieldErrors: { files: ["Select at least one JPEG, PNG, or WebP image."] },
      message: "No images selected.",
    };
  }
  if (files.length > 10) {
    return {
      status: "error",
      fieldErrors: { files: ["Upload at most 10 images at a time."] },
      message: "Too many files selected.",
    };
  }

  const parsed = mediaImageBatchSchema.safeParse({
    title: getFormString(formData, "title"),
    caption: getFormString(formData, "caption"),
    tournamentId: getFormString(formData, "tournamentId"),
    memberId: getFormString(formData, "memberId"),
    tags: parseMediaTags(getFormString(formData, "tags")),
    isPublished: getFormBool(formData, "isPublished"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: mapZodFieldErrors(parsed.error),
      message: "Please fix the highlighted fields.",
    };
  }

  const uploadedUrls: string[] = [];
  const rowsToInsert: Array<{
    kind: "image";
    title: string;
    caption: string | null;
    url: string;
    tournament_id: string | null;
    member_id: string | null;
    tags: string[];
    is_published: boolean;
  }> = [];

  for (let index = 0; index < files.length; index += 1) {
    const file = files[index];
    try {
      const uploaded = await uploadAdminImage(supabase, "media", file);
      uploadedUrls.push(uploaded.url);

      const baseTitle = parsed.data.title;
      const itemTitle = baseTitle
        ? files.length > 1
          ? `${baseTitle} (${index + 1})`
          : baseTitle
        : titleFromFilename(file.name);

      rowsToInsert.push({
        kind: "image",
        title: itemTitle,
        caption: parsed.data.caption,
        url: uploaded.url,
        tournament_id: parsed.data.tournamentId,
        member_id: parsed.data.memberId,
        tags: parsed.data.tags,
        is_published: parsed.data.isPublished,
      });
    } catch (error) {
      for (const url of uploadedUrls) {
        await removeAdminImage(supabase, "media", url).catch(() => {});
      }
      return {
        status: "error",
        fieldErrors: {
          files: [
            error instanceof Error ? error.message : "Image upload failed.",
          ],
        },
        message: "Image upload failed.",
      };
    }
  }

  const { data: inserted, error: insertErr } = await supabase
    .from("media")
    .insert(rowsToInsert)
    .select("id");

  if (insertErr) {
    for (const url of uploadedUrls) {
      await removeAdminImage(supabase, "media", url).catch(() => {});
    }
    return {
      status: "error",
      fieldErrors: {},
      message: "Could not save uploaded media records.",
    };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "create",
    entity: "media",
    details: {
      kind: "image",
      count: inserted?.length ?? rowsToInsert.length,
    },
  });

  revalidateAdminEntity("media");
  return {
    status: "success",
    fieldErrors: {},
    message: `${rowsToInsert.length} image(s) uploaded.`,
  };
}

export async function createMediaVideoAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const { supabase, userId } = await requireStaff();

  const parsed = mediaVideoSchema.safeParse({
    title: getFormString(formData, "title"),
    url: getFormString(formData, "url"),
    caption: getFormString(formData, "caption"),
    tournamentId: getFormString(formData, "tournamentId"),
    memberId: getFormString(formData, "memberId"),
    tags: parseMediaTags(getFormString(formData, "tags")),
    isPublished: getFormBool(formData, "isPublished"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: mapZodFieldErrors(parsed.error),
      message: "Please fix the highlighted fields.",
    };
  }

  const data = parsed.data;
  const { data: inserted, error } = await supabase
    .from("media")
    .insert({
      kind: "video",
      title: data.title,
      url: data.url,
      caption: data.caption,
      tournament_id: data.tournamentId,
      member_id: data.memberId,
      tags: data.tags,
      is_published: data.isPublished,
    })
    .select("id")
    .single();

  if (error || !inserted) {
    return {
      status: "error",
      fieldErrors: {},
      message: "Could not save video link.",
    };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "create",
    entity: "media",
    entityId: inserted.id,
    details: { kind: "video", title: data.title },
  });

  revalidateAdminEntity("media");
  return {
    status: "success",
    fieldErrors: {},
    message: "Video link added.",
  };
}

export async function updateMediaItemAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const { supabase, userId } = await requireStaff();

  const mediaId = getFormString(formData, "id").trim();
  if (!uuidSchema.safeParse(mediaId).success) {
    return {
      status: "error",
      fieldErrors: {},
      message: "Invalid media ID.",
    };
  }

  const { data: existing, error: fetchErr } = await supabase
    .from("media")
    .select("id,kind")
    .eq("id", mediaId)
    .maybeSingle();

  if (fetchErr || !existing) {
    return {
      status: "error",
      fieldErrors: {},
      message: "Media item not found.",
    };
  }

  const parsed = mediaUpdateSchema.safeParse({
    title: getFormString(formData, "title"),
    caption: getFormString(formData, "caption"),
    tournamentId: getFormString(formData, "tournamentId"),
    memberId: getFormString(formData, "memberId"),
    tags: parseMediaTags(getFormString(formData, "tags")),
    isPublished: getFormBool(formData, "isPublished"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: mapZodFieldErrors(parsed.error),
      message: "Please fix the highlighted fields.",
    };
  }

  let nextVideoUrl: string | undefined;
  if (existing.kind === "video") {
    const urlCheck = mediaVideoUrlSchema.safeParse(getFormString(formData, "url"));
    if (!urlCheck.success) {
      return {
        status: "error",
        fieldErrors: {
          url: [urlCheck.error.issues[0]?.message ?? "Invalid video URL."],
        },
        message: "Please fix the highlighted fields.",
      };
    }
    nextVideoUrl = urlCheck.data;
  }

  const updatePayload = {
    title: parsed.data.title,
    caption: parsed.data.caption,
    tournament_id: parsed.data.tournamentId,
    member_id: parsed.data.memberId,
    tags: parsed.data.tags,
    is_published: parsed.data.isPublished,
    ...(nextVideoUrl ? { url: nextVideoUrl } : {}),
  };

  const { error: updateErr } = await supabase
    .from("media")
    .update(updatePayload)
    .eq("id", mediaId);

  if (updateErr) {
    return {
      status: "error",
      fieldErrors: {},
      message: "Could not update media item.",
    };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "update",
    entity: "media",
    entityId: mediaId,
    details: { title: parsed.data.title, is_published: parsed.data.isPublished },
  });

  revalidateAdminEntity("media");
  return {
    status: "success",
    fieldErrors: {},
    message: "Media item updated.",
  };
}

export async function toggleMediaPublishedAction(
  id: string,
  isPublished: boolean,
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireStaff();
  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, message: "Invalid media ID." };
  }

  const { error } = await supabase
    .from("media")
    .update({ is_published: isPublished })
    .eq("id", id);

  if (error) {
    return { ok: false, message: "Could not update media visibility." };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "status_change",
    entity: "media",
    entityId: id,
    details: { is_published: isPublished },
  });

  revalidateAdminEntity("media");
  return { ok: true, message: isPublished ? "Published." : "Unpublished." };
}

export async function deleteMediaAction(
  id: string,
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireAdmin();
  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, message: "Invalid media ID." };
  }

  const { data: existing } = await supabase
    .from("media")
    .select("kind,title,url,thumbnail_url")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("media").delete().eq("id", id);
  if (error) {
    return { ok: false, message: "Could not delete media item." };
  }

  if (existing?.kind === "image" && existing.url) {
    await removeAdminImage(supabase, "media", existing.url).catch(() => {});
  }
  if (existing?.thumbnail_url) {
    await removeAdminImage(supabase, "media", existing.thumbnail_url).catch(
      () => {},
    );
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "delete",
    entity: "media",
    entityId: id,
    details: { title: existing?.title ?? null, kind: existing?.kind ?? null },
  });

  revalidateAdminEntity("media");
  return { ok: true, message: "Media item deleted." };
}
