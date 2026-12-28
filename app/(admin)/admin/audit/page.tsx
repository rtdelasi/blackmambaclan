import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { AdminPageSkeleton } from "@/components/admin";
import { ErrorState } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { AuditClient, type DemoTableCount } from "./AuditClient";

export const metadata: Metadata = {
  title: "Audit Log & Demo Purge",
  robots: { index: false, follow: false },
};

const DEMO_TABLES = [
  { table: "members", label: "Members" },
  { table: "leaders", label: "Leaders" },
  { table: "tournaments", label: "Tournaments" },
  { table: "achievements", label: "Achievements" },
  { table: "matches", label: "Matches" },
  { table: "media", label: "Media" },
  { table: "announcements", label: "Announcements" },
  { table: "applications", label: "Applications" },
] as const;

export default function AdminAuditPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminAuditContent />
    </Suspense>
  );
}

async function AdminAuditContent() {
  await io();
  const { profile, supabase } = await requireAdmin();
  const isSuper = profile.role === "super_admin";

  const [{ data: auditRows, error }, actorProfilesRes, demoCounts] =
    await Promise.all([
      supabase
        .from("audit_log")
        .select("id,actor_id,action,entity,entity_id,details,created_at")
        .order("created_at", { ascending: false })
        .limit(200),
      isSuper
        ? supabase.from("admin_profiles").select("user_id,display_name")
        : Promise.resolve({ data: [] }),
      isSuper
        ? Promise.all(
            DEMO_TABLES.map(async ({ table, label }): Promise<DemoTableCount> => {
              const { count } = await supabase
                .from(table)
                .select("id", { count: "exact", head: true })
                .eq("is_demo", true);
              return { table, label, count: count ?? 0 };
            }),
          )
        : Promise.resolve([] as DemoTableCount[]),
    ]);

  const nameByUserId = new Map(
    (actorProfilesRes.data ?? []).map((item) => [
      item.user_id,
      item.display_name,
    ]),
  );

  const rows = (auditRows ?? []).map((row) => ({
    ...row,
    actor_name: row.actor_id ? (nameByUserId.get(row.actor_id) ?? null) : null,
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="type-mono-label text-silver">SECURITY & DATA</p>
        <h1 className="type-h2 mt-1 text-white">Audit Log</h1>
      </div>

      {error ? (
        <ErrorState description="Could not load audit log." />
      ) : (
        <AuditClient rows={rows} isSuper={isSuper} demoCounts={demoCounts} />
      )}
    </div>
  );
}
