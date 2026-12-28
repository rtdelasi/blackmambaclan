"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import {
  ConfirmDialog,
  DataTable,
  StatusBadge,
  type DataTableColumn,
  type DataTableFilter,
} from "@/components/admin";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StatTile,
  useToast,
} from "@/components/ui";
import { formatShortDate } from "@/lib/utils/format";
import { purgeDemoDataAction } from "./actions";

export interface AdminAuditRow {
  id: number;
  actor_id: string | null;
  actor_name: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  details: unknown;
  created_at: string;
}

export interface DemoTableCount {
  table: string;
  label: string;
  count: number;
}

interface AuditClientProps {
  rows: AdminAuditRow[];
  isSuper: boolean;
  demoCounts: DemoTableCount[];
}

function summarizeDetails(details: unknown): string {
  if (!details || typeof details !== "object") return "—";
  try {
    const raw = JSON.stringify(details);
    return raw.length > 100 ? `${raw.slice(0, 97)}...` : raw;
  } catch {
    return "—";
  }
}

export function AuditClient({ rows, isSuper, demoCounts }: AuditClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [purgeOpen, setPurgeOpen] = React.useState(false);
  const [purging, setPurging] = React.useState(false);

  const totalDemoRows = demoCounts.reduce((sum, item) => sum + item.count, 0);

  async function handlePurgeConfirm() {
    setPurging(true);
    const result = await purgeDemoDataAction("PURGE DEMO");
    setPurging(false);
    setPurgeOpen(false);
    if (!result.ok) {
      toast({
        variant: "danger",
        title: "Demo purge failed",
        description: result.message,
      });
      return;
    }
    toast({ variant: "success", title: result.message ?? "Demo data purged" });
    router.refresh();
  }

  const uniqueActions = Array.from(new Set(rows.map((row) => row.action)));
  const uniqueEntities = Array.from(new Set(rows.map((row) => row.entity)));

  const columns: DataTableColumn<AdminAuditRow>[] = [
    {
      key: "created_at",
      header: "Date",
      sortValue: (row) => row.created_at,
      render: (row) => (
        <span className="whitespace-nowrap text-xs text-silver">
          {formatShortDate(row.created_at)}
        </span>
      ),
    },
    {
      key: "actor",
      header: "Actor",
      searchValue: (row) => `${row.actor_name ?? ""} ${row.actor_id ?? ""}`,
      sortValue: (row) => row.actor_name ?? row.actor_id ?? "",
      render: (row) => (
        <span className="text-sm font-medium text-white">
          {row.actor_name || row.actor_id || "System"}
        </span>
      ),
    },
    {
      key: "action",
      header: "Action",
      sortValue: (row) => row.action,
      render: (row) => <StatusBadge status={row.action} />,
    },
    {
      key: "entity",
      header: "Entity",
      searchValue: (row) => `${row.entity} ${row.entity_id ?? ""}`,
      sortValue: (row) => row.entity,
      render: (row) => (
        <div>
          <span className="font-mono text-xs text-white">{row.entity}</span>
          {row.entity_id && (
            <p className="font-mono text-[11px] text-muted">{row.entity_id}</p>
          )}
        </div>
      ),
    },
    {
      key: "details",
      header: "Details",
      searchValue: (row) => summarizeDetails(row.details),
      render: (row) => (
        <span className="font-mono text-xs text-silver">
          {summarizeDetails(row.details)}
        </span>
      ),
    },
  ];

  const filters: DataTableFilter<AdminAuditRow>[] = [
    {
      key: "action",
      label: "Action",
      options: [
        { value: "", label: "All actions" },
        ...uniqueActions.map((action) => ({
          value: action,
          label: action.replaceAll("_", " "),
        })),
      ],
      value: (row) => row.action,
    },
    {
      key: "entity",
      label: "Entity",
      options: [
        { value: "", label: "All entities" },
        ...uniqueEntities.map((entity) => ({
          value: entity,
          label: entity.replaceAll("_", " "),
        })),
      ],
      value: (row) => row.entity,
    },
  ];

  return (
    <div className="space-y-8">
      <DataTable
        rows={rows}
        columns={columns}
        getRowKey={(row) => String(row.id)}
        filters={filters}
        searchLabel="Search audit log"
        emptyTitle="No audit entries yet"
        emptyDescription="Admin mutations will be recorded here automatically."
      />

      {isSuper && (
        <Card className="border-danger-border">
          <CardHeader>
            <CardTitle className="text-danger">
              Demo Data Purge (Super Admin Only)
            </CardTitle>
            <CardDescription>
              Deletes only rows marked <code className="font-mono">is_demo = true</code>{" "}
              and their uploaded storage files. Production records are untouched.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {demoCounts.map((item) => (
                <StatTile
                  key={item.table}
                  label={item.label}
                  value={item.count}
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
              <p className="text-sm text-silver">
                {totalDemoRows === 0
                  ? "No demo records remain in the database."
                  : `${totalDemoRows} total demo record(s) ready to purge.`}
              </p>
              <Button
                type="button"
                variant="danger"
                size="sm"
                disabled={totalDemoRows === 0 || purging}
                onClick={() => setPurgeOpen(true)}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Purge demo data
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={purgeOpen}
        title="Purge all demo data?"
        description={`This will permanently delete ${totalDemoRows} demo record(s) and their storage objects.`}
        confirmLabel="Purge demo data"
        requiredText="PURGE DEMO"
        pending={purging}
        onCancel={() => setPurgeOpen(false)}
        onConfirm={handlePurgeConfirm}
      />
    </div>
  );
}
