import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { AdminPageSkeleton } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import {
  AchievementForm,
  type AchievementFormInitialData,
} from "../AchievementForm";

export const metadata: Metadata = {
  title: "Edit Achievement",
  robots: { index: false, follow: false },
};

export default function EditAchievementPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <EditAchievementContent params={params} />
    </Suspense>
  );
}

async function EditAchievementContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await io();
  const [{ profile, supabase }, { id }] = await Promise.all([
    requireStaff(),
    params,
  ]);

  const [
    { data: achievement },
    { data: links },
    { data: tournaments },
    { data: members },
  ] = await Promise.all([
    supabase.from("achievements").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("member_achievements")
      .select("member_id")
      .eq("achievement_id", id),
    supabase
      .from("tournaments")
      .select("id,name")
      .order("starts_on", { ascending: false })
      .order("name", { ascending: true }),
    supabase
      .from("members")
      .select("id,username")
      .order("username", { ascending: true }),
  ]);

  if (!achievement) {
    notFound();
  }

  const initial: AchievementFormInitialData = {
    id: achievement.id,
    title: achievement.title,
    slug: achievement.slug,
    description: achievement.description ?? "",
    achievedOn: achievement.achieved_on ?? "",
    category: achievement.category,
    tournamentId: achievement.tournament_id ?? "",
    imageUrl: achievement.image_url,
    isFeatured: achievement.is_featured,
    isPublished: achievement.is_published,
    memberIds: (links ?? []).map((item) => item.member_id),
  };

  const canDelete =
    profile.role === "admin" || profile.role === "super_admin";

  return (
    <div className="space-y-6">
      <div>
        <p className="type-mono-label text-silver">HALL OF FAME</p>
        <h1 className="type-h2 mt-1 text-white">Edit {achievement.title}</h1>
      </div>

      <AchievementForm
        initial={initial}
        tournaments={tournaments ?? []}
        members={members ?? []}
        canDelete={canDelete}
      />
    </div>
  );
}
