import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { AdminPageSkeleton } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import {
  TournamentForm,
  type TournamentFormInitialData,
} from "../TournamentForm";

export const metadata: Metadata = {
  title: "Edit Tournament",
  robots: { index: false, follow: false },
};

export default function EditTournamentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <EditTournamentContent params={params} />
    </Suspense>
  );
}

async function EditTournamentContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await io();
  const [{ profile, supabase }, { id }] = await Promise.all([
    requireStaff(),
    params,
  ]);

  const { data: tournament } = await supabase
    .from("tournaments")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!tournament) {
    notFound();
  }

  const initial: TournamentFormInitialData = {
    id: tournament.id,
    name: tournament.name,
    slug: tournament.slug,
    organizer: tournament.organizer ?? "",
    startsOn: tournament.starts_on ?? "",
    endsOn: tournament.ends_on ?? "",
    result: tournament.result ?? "",
    description: tournament.description ?? "",
    coverUrl: tournament.cover_url,
    isPublished: tournament.is_published,
  };

  const canDelete =
    profile.role === "admin" || profile.role === "super_admin";

  return (
    <div className="space-y-6">
      <div>
        <p className="type-mono-label text-silver">COMPETITIONS</p>
        <h1 className="type-h2 mt-1 text-white">Edit {tournament.name}</h1>
      </div>

      <TournamentForm initial={initial} canDelete={canDelete} />
    </div>
  );
}
