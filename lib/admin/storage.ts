import "server-only";

import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

export type AdminStorageBucket = "avatars" | "media";

const STORAGE_RULES: Record<
  AdminStorageBucket,
  { maxBytes: number; extensions: Record<string, string> }
> = {
  avatars: {
    maxBytes: 2 * 1024 * 1024,
    extensions: {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    },
  },
  media: {
    maxBytes: 5 * 1024 * 1024,
    extensions: {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    },
  },
};

export async function uploadAdminImage(
  client: SupabaseClient<Database>,
  bucket: AdminStorageBucket,
  file: File,
) {
  const rules = STORAGE_RULES[bucket];
  const extension = rules.extensions[file.type];
  if (!extension) {
    throw new Error("Choose a JPEG, PNG, or WebP image.");
  }
  if (file.size === 0 || file.size > rules.maxBytes) {
    throw new Error(
      `Image must be larger than 0 bytes and no more than ${rules.maxBytes / (1024 * 1024)} MB.`,
    );
  }

  const path = `${randomUUID()}.${extension}`;
  const { error } = await client.storage.from(bucket).upload(path, file, {
    cacheControl: "31536000",
    contentType: file.type,
    upsert: false,
  });
  if (error) {
    console.error("Could not upload admin image.", {
      bucket,
      code: error.name,
    });
    throw new Error("Image upload failed. Please try again.");
  }

  const { data } = client.storage.from(bucket).getPublicUrl(path);
  return { path, url: data.publicUrl };
}

export async function removeAdminImage(
  client: SupabaseClient<Database>,
  bucket: AdminStorageBucket,
  publicUrl: string | null,
) {
  if (!publicUrl) return false;

  let url: URL;
  try {
    url = new URL(publicUrl);
  } catch {
    return false;
  }

  const prefix = `/storage/v1/object/public/${bucket}/`;
  if (!url.pathname.startsWith(prefix)) return false;
  const path = decodeURIComponent(url.pathname.slice(prefix.length));
  if (!path || path.split("/").some((part) => part === "..")) return false;

  const { error } = await client.storage.from(bucket).remove([path]);
  if (error) {
    console.error("Could not remove replaced admin image.", {
      bucket,
      code: error.name,
    });
    throw new Error("The old image could not be removed.");
  }
  return true;
}
