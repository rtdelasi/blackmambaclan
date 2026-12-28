import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { AdminPageSkeleton } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import { LeaderForm, type LeaderFormInitialData } from "../LeaderForm";

export const metadata: Metadata = {
  title: "Edit Leader",
  robots: { index: false, follow: false },
};

export default function EditLeaderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <EditLeaderContent params={params} />
    </Suspense>
  );
}

async function EditLeaderContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await io();
  const [{ profile, supabase }, { id }] = await Promise.all([
    requireStaff(),
    params,
  ]);

  const [{ data: leader }, { data: members }] = await Promise.all([
    supabase.from("leaders").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("members")
      .select("id,username")
      .order("username", { ascending: true }),
  ]);

  if (!leader) {
    notFound();
  }

  const initial: LeaderFormInitialData = {
    id: leader.id,
    alias: leader.alias,
    slug: leader.slug,
    fullName: leader.full_name ?? "",
    avatarUrl: leader.avatar_url,
    position: leader.position,
    bio: leader.bio ?? "",
    responsibilities: leader.responsibilities ?? [],
    experience: leader.experience ?? "",
    statement: leader.statement ?? "",
    memberId: leader.member_id ?? "",
    sortOrder: leader.sort_order,
    isActive: leader.is_active,
  };

  const canDelete =
    profile.role === "admin" || profile.role === "super_admin";

  return (
    <div className="space-y-6">
      <div>
        <p className="type-mono-label text-silver">LEADERSHIP</p>
        <h1 className="type-h2 mt-1 text-white">Edit {leader.alias}</h1>
      </div>

      <LeaderForm
        initial={initial}
        members={members ?? []}
        canDelete={canDelete}
      />
    </div>
  );
}
