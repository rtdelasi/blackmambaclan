import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { AdminPageSkeleton } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import {
  AchievementForm,
  type AchievementFormInitialData,
} from "../AchievementForm";

export const metadata: Metadata = {
  title: "New Achievement",
  robots: { index: false, follow: false },
};

export default function NewAchievementPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <NewAchievementContent />
    </Suspense>
  );
}

async function NewAchievementContent() {
  await io();
  const { supabase } = await requireStaff();

  const [{ data: tournaments }, { data: members }] = await Promise.all([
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

  const initial: AchievementFormInitialData = {
    title: "",
    slug: "",
    description: "",
    achievedOn: new Date().toISOString().slice(0, 10),
    category: "clan",
    tournamentId: "",
    imageUrl: null,
    isFeatured: false,
    isPublished: true,
    memberIds: [],
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="type-mono-label text-silver">HALL OF FAME</p>
        <h1 className="type-h2 mt-1 text-white">Add Achievement</h1>
      </div>

      <AchievementForm
        initial={initial}
        tournaments={tournaments ?? []}
        members={members ?? []}
        canDelete={false}
      />
    </div>
  );
}
