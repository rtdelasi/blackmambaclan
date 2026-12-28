import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { AdminPageSkeleton } from "@/components/admin";
import { requireAdmin } from "@/lib/auth";
import { ApplicationDetailClient } from "./ApplicationDetailClient";

export const metadata: Metadata = {
  title: "Review Application",
  robots: { index: false, follow: false },
};

export default function AdminApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminApplicationDetailContent params={params} />
    </Suspense>
  );
}

async function AdminApplicationDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await io();
  const [{ profile, supabase }, { id }] = await Promise.all([
    requireAdmin(),
    params,
  ]);

  const { data: application } = await supabase
    .from("applications")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!application) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="type-mono-label text-silver">RECRUITMENT</p>
        <h1 className="type-h2 mt-1 text-white">
          {application.gaming_username}
        </h1>
      </div>

      <ApplicationDetailClient
        application={application}
        canDelete={profile.role === "super_admin"}
      />
    </div>
  );
}
