import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { UserPlus } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin";
import { Button, ErrorState } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { LeadersTableClient } from "./LeadersTableClient";

export const metadata: Metadata = {
  title: "Manage Leaders",
  robots: { index: false, follow: false },
};

export default function AdminLeadersPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminLeadersContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminLeadersContent({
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

  const { data: leaders, error } = await supabase
    .from("leaders")
    .select(
      "id,slug,alias,avatar_url,position,responsibilities,sort_order,is_active",
    )
    .order("sort_order", { ascending: true })
    .order("alias", { ascending: true });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="type-mono-label text-silver">LEADERSHIP</p>
          <h1 className="type-h2 mt-1 text-white">Leaders</h1>
        </div>
        <Button href="/admin/leaders/new" size="sm">
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Add leader
        </Button>
      </div>

      {params.saved === "created" && (
        <p
          role="status"
          className="rounded-md border border-success-border bg-success-bg p-3 text-sm text-success"
        >
          Leader created and public leadership pages revalidated.
        </p>
      )}

      {error ? (
        <ErrorState description="Could not load leaders from the database." />
      ) : (
        <LeadersTableClient rows={leaders ?? []} canDelete={canDelete} />
      )}
    </div>
  );
}
