"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import type { AdminFormState } from "@/components/admin";
import { writeAuditEntry } from "@/lib/admin/audit";
import { revalidateAdminEntity } from "@/lib/admin/revalidate";
import { removeAdminImage, uploadAdminImage } from "@/lib/admin/storage";
import { requireAdmin, requireStaff } from "@/lib/auth";
import {
  parseTournamentFormData,
  tournamentSchema,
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

export async function checkTournamentSlugAvailability(
  slug: string,
  excludeId?: string,
): Promise<boolean> {
  const { supabase } = await requireStaff();
  const clean = slug.trim().toLowerCase();
  if (!SLUG_REGEX.test(clean)) return false;

  let tourQuery = supabase
    .from("tournaments")
    .select("id")
    .eq("slug", clean)
    .limit(1);
  if (excludeId && uuidSchema.safeParse(excludeId).success) {
    tourQuery = tourQuery.neq("id", excludeId);
  }

  const [tourRes, achRes] = await Promise.all([
    tourQuery,
    supabase.from("achievements").select("id").eq("slug", clean).limit(1),
  ]);

  if (tourRes.error || achRes.error) return false;
  return (tourRes.data?.length ?? 0) === 0 && (achRes.data?.length ?? 0) === 0;
}

export async function saveTournamentAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const { supabase, userId } = await requireStaff();

  const rawId = formData.get("id");
  const tournamentId =
    typeof rawId === "string" && rawId.trim() ? rawId.trim() : null;
  if (tournamentId && !uuidSchema.safeParse(tournamentId).success) {
    return {
      status: "error",
      fieldErrors: {},
      message: "Invalid tournament identifier.",
    };
  }

  const parsed = tournamentSchema.safeParse(parseTournamentFormData(formData));
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: mapZodFieldErrors(parsed.error),
      message: "Please fix the highlighted fields.",
    };
  }

  const data = parsed.data;
  const slugAvailable = await checkTournamentSlugAvailability(
    data.slug,
    tournamentId ?? undefined,
  );
  if (!slugAvailable) {
    return {
      status: "error",
      fieldErrors: {
        slug: ["This slug is already used by a tournament or achievement."],
      },
      message: "Slug is already in use.",
    };
  }

  const removeCover = formData.get("removeCover") === "true";
  const coverEntry = formData.get("cover");
  const coverFile =
    coverEntry instanceof File && coverEntry.size > 0 ? coverEntry : null;

  let existingCoverUrl: string | null = null;
  if (tournamentId) {
    const { data: existing, error: existingErr } = await supabase
      .from("tournaments")
      .select("id,cover_url")
      .eq("id", tournamentId)
      .maybeSingle();
    if (existingErr || !existing) {
      return {
        status: "error",
        fieldErrors: {},
        message: "Tournament could not be found.",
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
    name: data.name,
    slug: data.slug,
    organizer: data.organizer,
    starts_on: data.startsOn,
    ends_on: data.endsOn,
    result: data.result,
    description: data.description,
    cover_url: nextCoverUrl,
    is_published: data.isPublished,
  };

  let savedId = tournamentId;

  if (tournamentId) {
    const { error: updateErr } = await supabase
      .from("tournaments")
      .update(rowPayload)
      .eq("id", tournamentId);

    if (updateErr) {
      if (uploadedNewUrl) {
        await removeAdminImage(supabase, "media", uploadedNewUrl).catch(
          () => {},
        );
      }
      return {
        status: "error",
        fieldErrors: {},
        message: "Could not save tournament changes.",
      };
    }
  } else {
    const { data: inserted, error: insertErr } = await supabase
      .from("tournaments")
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
        message: "Could not create tournament.",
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
      action: tournamentId ? "update" : "create",
      entity: "tournaments",
      entityId: savedId,
      details: {
        name: data.name,
        is_published: data.isPublished,
      },
    });
  }

  revalidateAdminEntity("achievements");

  if (!tournamentId) {
    redirect("/admin/tournaments?saved=created");
  }

  return {
    status: "success",
    fieldErrors: {},
    message: "Tournament updated.",
  };
}

export async function toggleTournamentPublishedAction(
  id: string,
  isPublished: boolean,
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireStaff();
  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, message: "Invalid tournament ID." };
  }

  const { error } = await supabase
    .from("tournaments")
    .update({ is_published: isPublished })
    .eq("id", id);

  if (error) {
    return { ok: false, message: "Could not update tournament." };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "status_change",
    entity: "tournaments",
    entityId: id,
    details: { is_published: isPublished },
  });

  revalidateAdminEntity("achievements");
  return { ok: true, message: "Tournament updated." };
}

export async function deleteTournamentAction(
  id: string,
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireAdmin();
  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, message: "Invalid tournament ID." };
  }

  const { data: existing } = await supabase
    .from("tournaments")
    .select("name,cover_url")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("tournaments").delete().eq("id", id);
  if (error) {
    return { ok: false, message: "Could not delete tournament." };
  }

  if (existing?.cover_url) {
    await removeAdminImage(supabase, "media", existing.cover_url).catch(
      () => {},
    );
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "delete",
    entity: "tournaments",
    entityId: id,
    details: { name: existing?.name ?? null },
  });

  revalidateAdminEntity("achievements");
  return { ok: true, message: "Tournament deleted." };
}
