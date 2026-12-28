import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { AdminPageSkeleton } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import {
  AnnouncementForm,
  type AnnouncementFormInitialData,
} from "../AnnouncementForm";

export const metadata: Metadata = {
  title: "New Announcement",
  robots: { index: false, follow: false },
};

export default function NewAnnouncementPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <NewAnnouncementContent />
    </Suspense>
  );
}

async function NewAnnouncementContent() {
  await io();
  await requireStaff();

  const initial: AnnouncementFormInitialData = {
    title: "",
    slug: "",
    excerpt: "",
    body: "",
    coverUrl: null,
    isPinned: false,
    isPublished: false,
    publishAt: "",
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="type-mono-label text-silver">UPDATES</p>
        <h1 className="type-h2 mt-1 text-white">New Announcement</h1>
      </div>

      <AnnouncementForm initial={initial} canDelete={false} />
    </div>
  );
}
