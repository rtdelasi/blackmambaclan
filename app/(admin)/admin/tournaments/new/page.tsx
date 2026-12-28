import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { AdminPageSkeleton } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import {
  TournamentForm,
  type TournamentFormInitialData,
} from "../TournamentForm";

export const metadata: Metadata = {
  title: "New Tournament",
  robots: { index: false, follow: false },
};

export default function NewTournamentPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <NewTournamentContent />
    </Suspense>
  );
}

async function NewTournamentContent() {
  await io();
  await requireStaff();

  const initial: TournamentFormInitialData = {
    name: "",
    slug: "",
    organizer: "",
    startsOn: "",
    endsOn: "",
    result: "",
    description: "",
    coverUrl: null,
    isPublished: true,
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="type-mono-label text-silver">COMPETITIONS</p>
        <h1 className="type-h2 mt-1 text-white">Add Tournament</h1>
      </div>

      <TournamentForm initial={initial} canDelete={false} />
    </div>
  );
}
