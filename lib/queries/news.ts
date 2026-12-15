import { cacheLife, cacheTag } from "next/cache";
import { DEMO_ANNOUNCEMENTS } from "@/lib/demo/news";
import { PUBLIC_CACHE_TAGS } from "@/lib/queries/cacheTags";
import { selectDataSource, throwQueryError } from "@/lib/queries/dataSource";
import type { AnnouncementRecord } from "@/lib/queries/types";
import { createPublicClient } from "@/lib/supabase/server";
import type { TableRow } from "@/lib/supabase/types";

type PublicAnnouncementRow = Pick<
  TableRow<"announcements">,
  | "id"
  | "slug"
  | "title"
  | "excerpt"
  | "body"
  | "cover_url"
  | "is_pinned"
  | "is_published"
  | "publish_at"
  | "is_demo"
  | "created_at"
>;

const ANNOUNCEMENT_PUBLIC_COLUMNS =
  "id,slug,title,excerpt,body,cover_url,is_pinned,is_published,publish_at,is_demo,created_at";

function mapAnnouncement(
  row: PublicAnnouncementRow,
): AnnouncementRecord {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    body: row.body,
    coverUrl: row.cover_url,
    isPinned: row.is_pinned,
    isPublished: row.is_published,
    publishAt: row.publish_at,
    createdAt: row.created_at,
    isDemo: row.is_demo,
  };
}

function sortAnnouncements(items: AnnouncementRecord[]) {
  return [...items].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return (b.publishAt ?? b.createdAt).localeCompare(
      a.publishAt ?? a.createdAt,
    );
  });
}

async function getAnnouncementsFromDatabase(): Promise<AnnouncementRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.announcements);

  const now = new Date().toISOString();
  const { data, error } = await createPublicClient()
    .from("announcements")
    .select(ANNOUNCEMENT_PUBLIC_COLUMNS)
    .eq("is_published", true)
    .or(`publish_at.is.null,publish_at.lte.${now}`);
  throwQueryError(error, "fetch announcements");
  return sortAnnouncements((data ?? []).map(mapAnnouncement));
}

export async function getAnnouncements(
  limit?: number,
): Promise<AnnouncementRecord[]> {
  const items = await selectDataSource(
    () =>
      sortAnnouncements(
        DEMO_ANNOUNCEMENTS.filter((announcement) => announcement.isPublished),
      ),
    getAnnouncementsFromDatabase,
  );
  return typeof limit === "number" ? items.slice(0, limit) : items;
}

export async function getAnnouncementBySlug(
  slug: string,
): Promise<AnnouncementRecord | null> {
  const announcements = await getAnnouncements();
  return announcements.find((announcement) => announcement.slug === slug) ?? null;
}
