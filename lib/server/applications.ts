import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ApplicationData } from "@/lib/validation/application";

const RATE_LIMIT = 3;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const dataDirectory = join(process.cwd(), ".data");
const applicationsFile = join(dataDirectory, "applications.json");

type ApplicationRow = {
  gaming_username: string;
  efootball_id: string | null;
  contact_whatsapp: string;
  contact_email: string | null;
  country: string | null;
  competitive_level: ApplicationData["competitiveLevel"];
  division: string | null;
  team_strength: number | null;
  preferred_playstyle: ApplicationData["preferredPlaystyle"] | null;
  preferred_formation: string | null;
  experience: string | null;
  why_join: string | null;
  extra_info: string | null;
  status: "new";
  ip_hash: string;
  is_demo: boolean;
};

type StoredApplication = ApplicationRow & {
  id: string;
  created_at: string;
};

export type ApplicationStorageResult =
  | { ok: true }
  | { ok: false; reason: "rate-limited" | "unavailable" };

function toApplicationRow(
  application: ApplicationData,
  ipHash: string,
): ApplicationRow {
  return {
    gaming_username: application.gamingUsername,
    efootball_id: application.efootballId ?? null,
    contact_whatsapp: application.contactWhatsapp,
    contact_email: application.contactEmail ?? null,
    country: application.country ?? null,
    competitive_level: application.competitiveLevel,
    division: application.division ?? null,
    team_strength: application.teamStrength ?? null,
    preferred_playstyle: application.preferredPlaystyle ?? null,
    preferred_formation: application.preferredFormation ?? null,
    experience: application.experience ?? null,
    why_join: application.whyJoin ?? null,
    extra_info: application.extraInfo ?? null,
    status: "new",
    ip_hash: ipHash,
    is_demo: process.env.NODE_ENV !== "production",
  };
}

function logStorageFailure(error: unknown) {
  const errorCode =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
      ? error.code
      : "unknown";

  console.error("Recruitment application storage failed.", { errorCode });
}

async function saveToSupabase(
  application: ApplicationData,
  ipHash: string,
): Promise<ApplicationStorageResult> {
  try {
    const client = createAdminClient();
    const cutoff = new Date(Date.now() - RATE_WINDOW_MS).toISOString();
    const { count, error: countError } = await client
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", cutoff);

    if (countError || count === null) {
      logStorageFailure(countError ?? new Error("Missing exact count."));
      return { ok: false, reason: "unavailable" };
    }

    if (count >= RATE_LIMIT) {
      return { ok: false, reason: "rate-limited" };
    }

    const { error: insertError } = await client
      .from("applications")
      .insert(toApplicationRow(application, ipHash));

    if (insertError) {
      logStorageFailure(insertError);
      return { ok: false, reason: "unavailable" };
    }

    return { ok: true };
  } catch (error) {
    logStorageFailure(error);
    return { ok: false, reason: "unavailable" };
  }
}

function isStoredApplication(value: unknown): value is StoredApplication {
  return (
    typeof value === "object" &&
    value !== null &&
    "ip_hash" in value &&
    typeof value.ip_hash === "string" &&
    "created_at" in value &&
    typeof value.created_at === "string"
  );
}

function isMissingFile(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "ENOENT"
  );
}

async function readDevApplications(): Promise<StoredApplication[]> {
  try {
    const contents = await readFile(applicationsFile, "utf8");
    const parsed: unknown = JSON.parse(contents);

    if (!Array.isArray(parsed) || !parsed.every(isStoredApplication)) {
      throw new Error("Invalid development applications file.");
    }

    return parsed;
  } catch (error) {
    if (isMissingFile(error)) {
      return [];
    }
    throw error;
  }
}

let devStoreQueue: Promise<void> = Promise.resolve();

async function withDevStoreLock<T>(operation: () => Promise<T>): Promise<T> {
  const previous = devStoreQueue;
  let release = () => {};
  devStoreQueue = new Promise<void>((resolve) => {
    release = resolve;
  });
  await previous;

  try {
    return await operation();
  } finally {
    release();
  }
}

async function saveToDevFile(
  application: ApplicationData,
  ipHash: string,
): Promise<ApplicationStorageResult> {
  return withDevStoreLock(async () => {
    const existing = await readDevApplications();
    const cutoff = Date.now() - RATE_WINDOW_MS;
    const recentCount = existing.filter((record) => {
      const createdAt = Date.parse(record.created_at);
      if (!Number.isFinite(createdAt)) {
        throw new Error("Invalid timestamp in development applications file.");
      }
      return record.ip_hash === ipHash && createdAt >= cutoff;
    }).length;

    if (recentCount >= RATE_LIMIT) {
      return { ok: false, reason: "rate-limited" };
    }

    await mkdir(dataDirectory, { recursive: true });
    const temporaryFile = join(dataDirectory, `${randomUUID()}.tmp`);
    const nextApplications: StoredApplication[] = [
      ...existing,
      {
        ...toApplicationRow(application, ipHash),
        id: randomUUID(),
        created_at: new Date().toISOString(),
        is_demo: true,
      },
    ];

    await writeFile(temporaryFile, JSON.stringify(nextApplications, null, 2), {
      encoding: "utf8",
      flag: "wx",
    });

    try {
      await rename(temporaryFile, applicationsFile);
    } catch (error) {
      try {
        await unlink(temporaryFile);
      } catch {
        // Preserve the storage error; the temporary file contains only dev data.
      }
      throw error;
    }

    return { ok: true };
  });
}

export async function storeApplication(
  application: ApplicationData,
  ipHash: string,
): Promise<ApplicationStorageResult> {
  const hasSupabaseUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasServiceRoleKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

  if (hasSupabaseUrl !== hasServiceRoleKey) {
    console.error("Recruitment storage has incomplete Supabase configuration.");
    return { ok: false, reason: "unavailable" };
  }

  if (hasSupabaseUrl && hasServiceRoleKey) {
    return saveToSupabase(application, ipHash);
  }

  if (process.env.NODE_ENV === "production") {
    console.error("Recruitment storage is not configured for production.");
    return { ok: false, reason: "unavailable" };
  }

  try {
    return await saveToDevFile(application, ipHash);
  } catch (error) {
    logStorageFailure(error);
    return { ok: false, reason: "unavailable" };
  }
}
