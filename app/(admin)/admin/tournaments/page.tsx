import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { Swords } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin";
import { Button, ErrorState } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { TournamentsTableClient } from "./TournamentsTableClient";

export const metadata: Metadata = {
  title: "Manage Tournaments",
  robots: { index: false, follow: false },
};

export default function AdminTournamentsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminTournamentsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminTournamentsContent({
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

  const { data: tournaments, error } = await supabase
    .from("tournaments")
    .select("id,slug,name,organizer,starts_on,result,is_published")
    .order("starts_on", { ascending: false })
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="type-mono-label text-silver">COMPETITIONS</p>
          <h1 className="type-h2 mt-1 text-white">Tournaments</h1>
        </div>
        <Button href="/admin/tournaments/new" size="sm">
          <Swords className="h-4 w-4" aria-hidden="true" />
          Add tournament
        </Button>
      </div>

      {params.saved === "created" && (
        <p
          role="status"
          className="rounded-md border border-success-border bg-success-bg p-3 text-sm text-success"
        >
          Tournament created and Hall of Fame revalidated.
        </p>
      )}

      {error ? (
        <ErrorState description="Could not load tournaments." />
      ) : (
        <TournamentsTableClient
          rows={tournaments ?? []}
          canDelete={canDelete}
        />
      )}
    </div>
  );
}
