import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { Award } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin";
import { Button, ErrorState } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { AchievementsTableClient } from "./AchievementsTableClient";

export const metadata: Metadata = {
  title: "Manage Achievements",
  robots: { index: false, follow: false },
};

export default function AdminAchievementsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminAchievementsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminAchievementsContent({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await io();
  const [{ profile, supabase }, params] = await Promise.all([
    requireStaff(),
    searchParams,
  ]);

  const canDelete =
    profile.role === "admin" || profile.role === "super_admin";

  const { data: achievements, error } = await supabase
    .from("achievements")
    .select("id,slug,title,category,achieved_on,is_featured,is_published")
    .order("achieved_on", { ascending: false })
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="type-mono-label text-silver">HALL OF FAME</p>
          <h1 className="type-h2 mt-1 text-white">Achievements</h1>
        </div>
        <Button href="/admin/achievements/new" size="sm">
          <Award className="h-4 w-4" aria-hidden="true" />
          Add achievement
        </Button>
      </div>

      {params.saved === "created" && (
        <p
          role="status"
          className="rounded-md border border-success-border bg-success-bg p-3 text-sm text-success"
        >
          Achievement created and Hall of Fame revalidated.
        </p>
      )}

      {error ? (
        <ErrorState description="Could not load achievements." />
      ) : (
        <AchievementsTableClient
          rows={achievements ?? []}
          canDelete={canDelete}
        />
      )}
    </div>
  );
}
