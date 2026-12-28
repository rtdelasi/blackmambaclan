import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { AdminPageSkeleton } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import {
  AnnouncementForm,
  type AnnouncementFormInitialData,
} from "../AnnouncementForm";

export const metadata: Metadata = {
  title: "Edit Announcement",
  robots: { index: false, follow: false },
};

function toDatetimeLocalValue(iso: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function EditAnnouncementPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <EditAnnouncementContent params={params} />
    </Suspense>
  );
}

async function EditAnnouncementContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await io();
  const [{ profile, supabase }, { id }] = await Promise.all([
    requireStaff(),
    params,
  ]);

  const { data: post } = await supabase
    .from("announcements")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!post) {
    notFound();
  }

  const initial: AnnouncementFormInitialData = {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt ?? "",
    body: post.body,
    coverUrl: post.cover_url,
    isPinned: post.is_pinned,
    isPublished: post.is_published,
    publishAt: toDatetimeLocalValue(post.publish_at),
  };

  const canDelete =
    profile.role === "admin" || profile.role === "super_admin";

  return (
    <div className="space-y-6">
      <div>
        <p className="type-mono-label text-silver">UPDATES</p>
        <h1 className="type-h2 mt-1 text-white">Edit {post.title}</h1>
      </div>

      <AnnouncementForm initial={initial} canDelete={canDelete} />
    </div>
  );
}
