"use server";

import { revalidatePath } from "next/cache";
import { writeAuditEntry } from "@/lib/admin/audit";
import { revalidateAdminEntity } from "@/lib/admin/revalidate";
import { removeAdminImage } from "@/lib/admin/storage";
import { requireSuper } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import type { AdminActionResult } from "../members/actions";

export async function purgeDemoDataAction(
  confirmation: string,
): Promise<AdminActionResult> {
  const { supabase, userId } = await requireSuper();

  if (confirmation !== "PURGE DEMO") {
    return {
      ok: false,
      message: 'Type "PURGE DEMO" exactly to confirm.',
    };
  }

  let adminClient: ReturnType<typeof createAdminClient>;
  try {
    adminClient = createAdminClient();
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error
          ? error.message
          : "Service role configuration is unavailable.",
    };
  }

  const [
    demoMembers,
    demoLeaders,
    demoTournaments,
    demoAchievements,
    demoMedia,
    demoAnnouncements,
  ] = await Promise.all([
    adminClient.from("members").select("id,avatar_url").eq("is_demo", true),
    adminClient.from("leaders").select("id,avatar_url").eq("is_demo", true),
    adminClient.from("tournaments").select("id,cover_url").eq("is_demo", true),
    adminClient.from("achievements").select("id,image_url").eq("is_demo", true),
    adminClient
      .from("media")
      .select("id,kind,url,thumbnail_url")
      .eq("is_demo", true),
    adminClient
      .from("announcements")
      .select("id,cover_url")
      .eq("is_demo", true),
  ]);

  const avatarUrls = [
    ...(demoMembers.data ?? []).map((row) => row.avatar_url),
    ...(demoLeaders.data ?? []).map((row) => row.avatar_url),
  ].filter((url): url is string => Boolean(url));

  const mediaUrls = [
    ...(demoTournaments.data ?? []).map((row) => row.cover_url),
    ...(demoAchievements.data ?? []).map((row) => row.image_url),
    ...(demoAnnouncements.data ?? []).map((row) => row.cover_url),
    ...(demoMedia.data ?? []).flatMap((row) => [
      row.kind === "image" ? row.url : null,
      row.thumbnail_url,
    ]),
  ].filter((url): url is string => Boolean(url));

  const deleteOrder = [
    "media",
    "matches",
    "achievements",
    "tournaments",
    "leaders",
    "members",
    "announcements",
    "applications",
  ] as const;

  const deletedCounts: Record<string, number> = {};

  for (const table of deleteOrder) {
    const { data, error } = await adminClient
      .from(table)
      .delete()
      .eq("is_demo", true)
      .select("id");

    if (error) {
      return {
        ok: false,
        message: `Failed while purging demo rows from ${table}.`,
      };
    }
    deletedCounts[table] = data?.length ?? 0;
  }

  for (const url of avatarUrls) {
    await removeAdminImage(adminClient, "avatars", url).catch(() => {});
  }
  for (const url of mediaUrls) {
    await removeAdminImage(adminClient, "media", url).catch(() => {});
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "purge_demo",
    entity: "demo_data",
    details: { deleted_counts: deletedCounts },
  });

  revalidateAdminEntity("members");
  revalidateAdminEntity("leaders");
  revalidateAdminEntity("achievements");
  revalidateAdminEntity("media");
  revalidateAdminEntity("announcements");
  revalidateAdminEntity("settings");
  revalidatePath("/admin");
  revalidatePath("/admin/audit");

  const totalDeleted = Object.values(deletedCounts).reduce(
    (sum, count) => sum + count,
    0,
  );

  return {
    ok: true,
    message: `Purged ${totalDeleted} demo record(s) and cleaned up storage.`,
  };
}
