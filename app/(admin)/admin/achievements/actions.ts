"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import type { AdminFormState } from "@/components/admin";
import { writeAuditEntry } from "@/lib/admin/audit";
import { revalidateAdminEntity } from "@/lib/admin/revalidate";
import { removeAdminImage, uploadAdminImage } from "@/lib/admin/storage";
import { requireAdmin, requireStaff } from "@/lib/auth";
import {
  achievementSchema,
  parseAchievementFormData,
} from "@/lib/validation/achievement";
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

export async function checkAchievementSlugAvailability(
  slug: string,
  excludeId?: string,
): Promise<boolean> {
  const { supabase } = await requireStaff();
  const clean = slug.trim().toLowerCase();
  if (!SLUG_REGEX.test(clean)) return false;

  let achQuery = supabase
    .from("achievements")
    .select("id")
    .eq("slug", clean)
    .limit(1);
  if (excludeId && uuidSchema.safeParse(excludeId).success) {
    achQuery = achQuery.neq("id", excludeId);
  }

  const [achRes, tourRes] = await Promise.all([
    achQuery,
    supabase.from("tournaments").select("id").eq("slug", clean).limit(1),
  ]);

  if (achRes.error || tourRes.error) return false;
  return (achRes.data?.length ?? 0) === 0 && (tourRes.data?.length ?? 0) === 0;
}

export async function saveAchievementAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const { supabase, userId } = await requireStaff();

  const rawId = formData.get("id");
  const achievementId =
    typeof rawId === "string" && rawId.trim() ? rawId.trim() : null;
  if (achievementId && !uuidSchema.safeParse(achievementId).success) {
    return {
      status: "error",
      fieldErrors: {},
      message: "Invalid achievement identifier.",
    };
  }

  const parsed = achievementSchema.safeParse(parseAchievementFormData(formData));
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: mapZodFieldErrors(parsed.error),
      message: "Please fix the highlighted fields.",
    };
  }

  const data = parsed.data;
  const slugAvailable = await checkAchievementSlugAvailability(
    data.slug,
    achievementId ?? undefined,
  );
  if (!slugAvailable) {
    return {
      status: "error",
      fieldErrors: {
        slug: ["This slug is already used by an achievement or tournament."],
      },
      message: "Slug is already in use.",
    };
  }

  const removeImage = formData.get("removeImage") === "true";
  const imageEntry = formData.get("image");
  const imageFile =
    imageEntry instanceof File && imageEntry.size > 0 ? imageEntry : null;

  let existingImageUrl: string | null = null;
  if (achievementId) {
    const { data: existing, error: existingErr } = await supabase
      .from("achievements")
      .select("id,image_url")
      .eq("id", achievementId)
      .maybeSingle();
    if (existingErr || !existing) {
      return {
        status: "error",
        fieldErrors: {},
        message: "Achievement could not be found.",
      };
    }
    existingImageUrl = existing.image_url;
  }

  let nextImageUrl = removeImage ? null : existingImageUrl;
  let uploadedNewUrl: string | null = null;

  if (imageFile) {
    try {
      const uploaded = await uploadAdminImage(supabase, "media", imageFile);
      nextImageUrl = uploaded.url;
      uploadedNewUrl = uploaded.url;
    } catch (error) {
      return {
        status: "error",
        fieldErrors: {
          image: [
            error instanceof Error ? error.message : "Image upload failed.",
          ],
        },
        message: "Image upload failed.",
      };
    }
  }

  const rowPayload = {
    title: data.title,
    slug: data.slug,
    description: data.description,
    achieved_on: data.achievedOn,
    category: data.category,
    tournament_id: data.tournamentId,
    image_url: nextImageUrl,
    is_featured: data.isFeatured,
    is_published: data.isPublished,
  };

  let savedId = achievementId;

  if (achievementId) {
    const { error: updateErr } = await supabase
      .from("achievements")
      .update(rowPayload)
      .eq("id", achievementId);

    if (updateErr) {
      if (uploadedNewUrl) {
        await removeAdminImage(supabase, "media", uploadedNewUrl).catch(
          () => {},
        );
      }
      return {
        status: "error",
        fieldErrors: {},
        message: "Could not save achievement changes.",
      };
    }
  } else {
    const { data: inserted, error: insertErr } = await supabase
      .from("achievements")
      .insert(rowPayload)
      .select("id")
      .single();

    if (insertErr || !inserted) {
      if (uploadedNewUrl) {
        await removeAdminImage(supabase, "media", uploadedNewUrl).catch(
          () => {},
        );
      }
      return {
        status: "error",
        fieldErrors: {},
        message: "Could not create achievement.",
      };
    }
    savedId = inserted.id;
  }

  if (savedId) {
    await supabase
      .from("member_achievements")
      .delete()
      .eq("achievement_id", savedId);
    if (data.memberIds.length > 0) {
      await supabase.from("member_achievements").insert(
        data.memberIds.map((memberId) => ({
          member_id: memberId,
          achievement_id: savedId,
        })),
      );
    }

    if (
      (uploadedNewUrl || removeImage) &&
      existingImageUrl &&
      existingImageUrl !== nextImageUrl
    ) {
      await removeAdminImage(supabase, "media", existingImageUrl).catch(
        () => {},
      );
    }

    await writeAuditEntry(supabase, {
      actorId: userId,
      action: achievementId ? "update" : "create",
      entity: "achievements",
      entityId: savedId,
      details: {
        title: data.title,
        category: data.category,
        is_published: data.isPublished,
      },
    });
  }

  revalidateAdminEntity("achievements");

  if (!achievementId) {
    redirect("/admin/achievements?saved=created");
  }

  return {
    status: "success",
    fieldErrors: {},
    message: "Achievement updated.",
  };
}

export async function toggleAchievementFlagAction(
  id: string,
  field: "is_published" | "is_featured",
  value: boolean,
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireStaff();
  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, message: "Invalid achievement ID." };
  }

  const updatePayload =
    field === "is_published"
      ? { is_published: value }
      : { is_featured: value };

  const { error } = await supabase
    .from("achievements")
    .update(updatePayload)
    .eq("id", id);

  if (error) {
    return { ok: false, message: "Could not update achievement." };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "update",
    entity: "achievements",
    entityId: id,
    details: { [field]: value },
  });

  revalidateAdminEntity("achievements");
  return { ok: true, message: "Achievement updated." };
}

export async function deleteAchievementAction(
  id: string,
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireAdmin();
  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, message: "Invalid achievement ID." };
  }

  const { data: existing } = await supabase
    .from("achievements")
    .select("title,image_url")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("achievements").delete().eq("id", id);
  if (error) {
    return { ok: false, message: "Could not delete achievement." };
  }

  if (existing?.image_url) {
    await removeAdminImage(supabase, "media", existing.image_url).catch(
      () => {},
    );
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "delete",
    entity: "achievements",
    entityId: id,
    details: { title: existing?.title ?? null },
  });

  revalidateAdminEntity("achievements");
  return { ok: true, message: "Achievement deleted." };
}
