import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { AdminPageSkeleton } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import { LeaderForm, type LeaderFormInitialData } from "../LeaderForm";

export const metadata: Metadata = {
  title: "New Leader",
  robots: { index: false, follow: false },
};

export default function NewLeaderPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <NewLeaderContent />
    </Suspense>
  );
}

async function NewLeaderContent() {
  await io();
  const { supabase } = await requireStaff();

  const { data: members } = await supabase
    .from("members")
    .select("id,username")
    .order("username", { ascending: true });

  const initial: LeaderFormInitialData = {
    alias: "",
    slug: "",
    fullName: "",
    avatarUrl: null,
    position: "",
    bio: "",
    responsibilities: [],
    experience: "",
    statement: "",
    memberId: "",
    sortOrder: 0,
    isActive: true,
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="type-mono-label text-silver">LEADERSHIP</p>
        <h1 className="type-h2 mt-1 text-white">Add Leader</h1>
      </div>

      <LeaderForm
        initial={initial}
        members={members ?? []}
        canDelete={false}
      />
    </div>
  );
}
