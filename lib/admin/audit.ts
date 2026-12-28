import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/lib/supabase/types";

export type AuditAction =
  | "create"
  | "update"
  | "delete"
  | "status_change"
  | "reorder"
  | "purge_demo";

export async function writeAuditEntry(
  client: SupabaseClient<Database>,
  entry: {
    actorId: string;
    action: AuditAction;
    entity: string;
    entityId?: string | null;
    details?: Json | null;
  },
) {
  const { error } = await client.from("audit_log").insert({
    actor_id: entry.actorId,
    action: entry.action,
    entity: entry.entity,
    entity_id: entry.entityId ?? null,
    details: entry.details ?? null,
  });
  if (error) {
    console.error("Could not write admin audit entry.", {
      code: error.code,
      entity: entry.entity,
      action: entry.action,
    });
    throw new Error("The change could not be recorded in the audit log.");
  }
}
