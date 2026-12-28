import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { AdminPageSkeleton } from "@/components/admin";
import { ErrorState } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { MediaManagerClient } from "./MediaManagerClient";

export const metadata: Metadata = {
  title: "Manage Media",
  robots: { index: false, follow: false },
};

export default function AdminMediaPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminMediaContent />
    </Suspense>
  );
}

async function AdminMediaContent() {
  await io();
  const { profile, supabase } = await requireStaff();
  const canDelete =
    profile.role === "admin" || profile.role === "super_admin";

  const [{ data: mediaRows, error }, { data: tournaments }, { data: members }] =
    await Promise.all([
      supabase
        .from("media")
        .select("id,kind,title,url,tags,is_published,created_at")
        .order("created_at", { ascending: false }),
      supabase
        .from("tournaments")
        .select("id,name")
        .order("starts_on", { ascending: false }),
      supabase
        .from("members")
        .select("id,username")
        .order("username", { ascending: true }),
    ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="type-mono-label text-silver">GALLERY</p>
        <h1 className="type-h2 mt-1 text-white">Media & Highlights</h1>
      </div>

      {error ? (
        <ErrorState description="Could not load media items." />
      ) : (
        <MediaManagerClient
          rows={mediaRows ?? []}
          tournaments={tournaments ?? []}
          members={members ?? []}
          canDelete={canDelete}
        />
      )}
    </div>
  );
}
