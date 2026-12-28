import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { AdminPageSkeleton } from "@/components/admin";
import { ErrorState } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { APPLICATION_STATUS_VALUES } from "@/lib/validation/applicationReview";
import { ApplicationsTableClient } from "./ApplicationsTableClient";

export const metadata: Metadata = {
  title: "Manage Applications",
  robots: { index: false, follow: false },
};

export default function AdminApplicationsPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminApplicationsContent />
    </Suspense>
  );
}

async function AdminApplicationsContent() {
  await io();
  const { profile, supabase } = await requireAdmin();
  const canDelete = profile.role === "super_admin";

  const { data: applications, error } = await supabase
    .from("applications")
    .select(
      "id,gaming_username,competitive_level,team_strength,country,status,created_at",
    )
    .order("created_at", { ascending: false });

  const counts: Record<(typeof APPLICATION_STATUS_VALUES)[number], number> = {
    new: 0,
    reviewing: 0,
    accepted: 0,
    waitlisted: 0,
    rejected: 0,
  };

  for (const row of applications ?? []) {
    if (row.status in counts) {
      counts[row.status as keyof typeof counts] += 1;
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="type-mono-label text-silver">RECRUITMENT</p>
        <h1 className="type-h2 mt-1 text-white">Applications</h1>
      </div>

      {error ? (
        <ErrorState description="Could not load applications." />
      ) : (
        <ApplicationsTableClient
          rows={applications ?? []}
          counts={counts}
          canDelete={canDelete}
        />
      )}
    </div>
  );
}
