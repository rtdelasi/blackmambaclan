import { DEMO_ANNOUNCEMENTS } from "@/lib/demo/news";
import type { AnnouncementRecord } from "@/lib/queries/types";

export async function getAnnouncements(
  limit?: number,
): Promise<AnnouncementRecord[]> {
  const items = DEMO_ANNOUNCEMENTS.filter((n) => n.isPublished).sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return (b.publishAt ?? b.createdAt).localeCompare(
      a.publishAt ?? a.createdAt,
    );
  });
  return typeof limit === "number" ? items.slice(0, limit) : items;
}

export async function getAnnouncementBySlug(
  slug: string,
): Promise<AnnouncementRecord | null> {
  return (
    DEMO_ANNOUNCEMENTS.find((n) => n.isPublished && n.slug === slug) ?? null
  );
}
