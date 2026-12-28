import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { AdminPageSkeleton } from "@/components/admin";
import { ErrorState } from "@/components/ui";
import { requireSuper } from "@/lib/auth";
import { UsersManagerClient } from "./UsersManagerClient";

export const metadata: Metadata = {
  title: "Manage Admin Users",
  robots: { index: false, follow: false },
};

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminUsersContent />
    </Suspense>
  );
}

async function AdminUsersContent() {
  await io();
  const { supabase, userId } = await requireSuper();

  const { data: profiles, error } = await supabase
    .from("admin_profiles")
    .select("user_id,display_name,role,created_at")
    .order("created_at", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <p className="type-mono-label text-silver">ACCESS CONTROL</p>
        <h1 className="type-h2 mt-1 text-white">Admin Users</h1>
      </div>

      {error ? (
        <ErrorState description="Could not load admin profiles." />
      ) : (
        <UsersManagerClient rows={profiles ?? []} currentUserId={userId} />
      )}
    </div>
  );
}
