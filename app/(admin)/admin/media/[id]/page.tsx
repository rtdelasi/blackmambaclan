import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { AdminPageSkeleton } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import { MediaEditForm } from "./MediaEditForm";

export const metadata: Metadata = {
  title: "Edit Media",
  robots: { index: false, follow: false },
};

export default function EditMediaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <EditMediaContent params={params} />
    </Suspense>
  );
}

async function EditMediaContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await io();
  const [{ profile, supabase }, { id }] = await Promise.all([
    requireStaff(),
    params,
  ]);

  const [{ data: item }, { data: tournaments }, { data: members }] =
    await Promise.all([
      supabase.from("media").select("*").eq("id", id).maybeSingle(),
      supabase
        .from("tournaments")
        .select("id,name")
        .order("starts_on", { ascending: false }),
      supabase
        .from("members")
        .select("id,username")
        .order("username", { ascending: true }),
    ]);

  if (!item) {
    notFound();
  }

  const canDelete =
    profile.role === "admin" || profile.role === "super_admin";

  return (
    <div className="space-y-6">
      <div>
        <p className="type-mono-label text-silver">GALLERY</p>
        <h1 className="type-h2 mt-1 text-white">Edit {item.title}</h1>
      </div>

      <MediaEditForm
        initial={{
          id: item.id,
          kind: item.kind,
          title: item.title,
          caption: item.caption ?? "",
          url: item.url,
          tournamentId: item.tournament_id ?? "",
          memberId: item.member_id ?? "",
          tags: (item.tags ?? []).join(", "),
          isPublished: item.is_published,
        }}
        tournaments={tournaments ?? []}
        members={members ?? []}
        canDelete={canDelete}
      />
    </div>
  );
}
