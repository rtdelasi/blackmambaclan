import "server-only";

import { revalidatePath, revalidateTag } from "next/cache";
import { PUBLIC_CACHE_TAGS } from "@/lib/queries/cacheTags";

const REVALIDATION = {
  members: {
    tags: [PUBLIC_CACHE_TAGS.members, PUBLIC_CACHE_TAGS.achievements],
    paths: [
      "/",
      "/players",
      "/players/[slug]",
      "/leadership/[slug]",
      "/hall-of-fame",
      "/hall-of-fame/[slug]",
      "/media",
      "/leaderboard",
    ],
  },
  leaders: {
    tags: [PUBLIC_CACHE_TAGS.leaders],
    paths: ["/", "/leadership", "/leadership/[slug]", "/about"],
  },
  achievements: {
    tags: [
      PUBLIC_CACHE_TAGS.achievements,
      PUBLIC_CACHE_TAGS.tournaments,
      PUBLIC_CACHE_TAGS.members,
    ],
    paths: [
      "/",
      "/players/[slug]",
      "/hall-of-fame",
      "/hall-of-fame/[slug]",
      "/media",
    ],
  },
  media: {
    tags: [PUBLIC_CACHE_TAGS.media, PUBLIC_CACHE_TAGS.members],
    paths: ["/", "/media"],
  },
  announcements: {
    tags: [PUBLIC_CACHE_TAGS.announcements],
    paths: ["/", "/news", "/news/[slug]"],
  },
  settings: {
    tags: [PUBLIC_CACHE_TAGS.settings, PUBLIC_CACHE_TAGS.stats],
    paths: ["/", "/about", "/recruit"],
  },
} as const;

export type RevalidationEntity = keyof typeof REVALIDATION;

export function revalidateAdminEntity(entity: RevalidationEntity) {
  const config = REVALIDATION[entity];
  for (const tag of config.tags) revalidateTag(tag, "max");
  for (const path of config.paths) {
    revalidatePath(path, path.includes("[") ? "page" : undefined);
  }
}
