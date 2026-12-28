import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { UserPlus } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin";
import { Button, ErrorState } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { MembersTableClient } from "./MembersTableClient";

export const metadata: Metadata = {
  title: "Manage Members",
  robots: { index: false, follow: false },
};

export default function AdminMembersPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminMembersContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminMembersContent({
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

  const { data: members, error } = await supabase
    .from("members")
    .select(
      "id,slug,username,avatar_url,clan_role,playstyle,team_strength,status,is_featured,is_verified,is_gamer_of_month,sort_order",
    )
    .order("sort_order", { ascending: true })
    .order("username", { ascending: true });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="type-mono-label text-silver">ROSTER</p>
          <h1 className="type-h2 mt-1 text-white">Members</h1>
        </div>
        <Button href="/admin/members/new" size="sm">
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Add member
        </Button>
      </div>

      {params.saved === "created" && (
        <p
          role="status"
          className="rounded-md border border-success-border bg-success-bg p-3 text-sm text-success"
        >
          Member created and public roster revalidated.
        </p>
      )}

      {error ? (
        <ErrorState description="Could not load members from the database." />
      ) : (
        <MembersTableClient rows={members ?? []} canDelete={canDelete} />
      )}
    </div>
  );
}
