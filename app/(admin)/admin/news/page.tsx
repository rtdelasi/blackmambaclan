import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { FilePlus2 } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin";
import { Button, ErrorState } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { NewsTableClient } from "./NewsTableClient";

export const metadata: Metadata = {
  title: "Manage Announcements",
  robots: { index: false, follow: false },
};

export default function AdminNewsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminNewsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminNewsContent({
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

  const { data: announcements, error } = await supabase
    .from("announcements")
    .select("id,slug,title,is_pinned,is_published,publish_at,created_at")
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="type-mono-label text-silver">UPDATES</p>
          <h1 className="type-h2 mt-1 text-white">Announcements</h1>
        </div>
        <Button href="/admin/news/new" size="sm">
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          Post announcement
        </Button>
      </div>

      {params.saved === "created" && (
        <p
          role="status"
          className="rounded-md border border-success-border bg-success-bg p-3 text-sm text-success"
        >
          Announcement created and news pages revalidated.
        </p>
      )}

      {error ? (
        <ErrorState description="Could not load announcements." />
      ) : (
        <NewsTableClient rows={announcements ?? []} canDelete={canDelete} />
      )}
    </div>
  );
}
