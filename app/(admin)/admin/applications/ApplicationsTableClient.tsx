"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, UserPlus } from "lucide-react";
import {
  ConfirmDialog,
  DataTable,
  StatusBadge,
  type DataTableColumn,
  type DataTableFilter,
} from "@/components/admin";
import { Button, StatTile, useToast } from "@/components/ui";
import { formatShortDate } from "@/lib/utils/format";
import { APPLICATION_STATUS_VALUES } from "@/lib/validation/applicationReview";
import { deleteApplicationAction } from "./actions";

export interface AdminApplicationRow {
  id: string;
  gaming_username: string;
  competitive_level: string;
  team_strength: number | null;
  country: string | null;
  status: string;
  created_at: string;
}

interface ApplicationsTableClientProps {
  rows: AdminApplicationRow[];
  counts: Record<(typeof APPLICATION_STATUS_VALUES)[number], number>;
  canDelete: boolean;
}

export function ApplicationsTableClient({
  rows,
  counts,
  canDelete,
}: ApplicationsTableClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] =
    React.useState<AdminApplicationRow | null>(null);

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    setBusyId(target.id);
    const result = await deleteApplicationAction(target.id);
    setBusyId(null);
    if (!result.ok) {
      toast({
        variant: "danger",
        title: "Delete failed",
        description: result.message,
      });
      return;
    }
    toast({ variant: "success", title: result.message ?? "Deleted" });
    router.refresh();
  }

  const columns: DataTableColumn<AdminApplicationRow>[] = [
    {
      key: "username",
      header: "Applicant",
      searchValue: (row) =>
        `${row.gaming_username} ${row.competitive_level} ${row.country ?? ""}`,
      sortValue: (row) => row.gaming_username,
      render: (row) => (
        <div className="min-w-0">
          <Link
            href={`/admin/applications/${row.id}`}
            className="font-semibold text-white hover:underline"
          >
            {row.gaming_username}
          </Link>
          <p className="text-xs capitalize text-muted">
            {row.competitive_level}
            {row.country ? ` · ${row.country}` : ""}
          </p>
        </div>
      ),
    },
    {
      key: "strength",
      header: "Strength",
      sortValue: (row) => row.team_strength ?? 0,
      render: (row) => (
        <span className="font-mono text-xs text-silver">
          {row.team_strength ?? "—"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortValue: (row) => row.status,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "created_at",
      header: "Submitted",
      sortValue: (row) => row.created_at,
      render: (row) => (
        <span className="text-xs text-silver">
          {formatShortDate(row.created_at)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            href={`/admin/applications/${row.id}`}
            variant="secondary"
            size="sm"
          >
            Review
          </Button>
          {row.status !== "accepted" && row.status !== "rejected" && (
            <Button
              href={`/admin/members/new?fromApplication=${row.id}`}
              variant="ghost"
              size="sm"
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              Convert
            </Button>
          )}
          {canDelete && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={busyId === row.id}
              aria-label={`Delete application from ${row.gaming_username}`}
              onClick={() => setDeleteTarget(row)}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const filters: DataTableFilter<AdminApplicationRow>[] = [
    {
      key: "status",
      label: "Status",
      options: [
        { value: "", label: "All statuses" },
        ...APPLICATION_STATUS_VALUES.map((value) => ({
          value,
          label: `${value.charAt(0).toUpperCase() + value.slice(1)} (${counts[value]})`,
        })),
      ],
      value: (row) => row.status,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {APPLICATION_STATUS_VALUES.map((status) => (
          <StatTile
            key={status}
            label={status.toUpperCase()}
            value={counts[status]}
          />
        ))}
      </div>

      <DataTable
        rows={rows}
        columns={columns}
        getRowKey={(row) => row.id}
        filters={filters}
        searchLabel="Search applications"
        emptyTitle="No applications found"
        emptyDescription="Recruitment submissions will appear here."
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete application?"
        description={
          deleteTarget
            ? `Permanently delete the application from ${deleteTarget.gaming_username}?`
            : ""
        }
        confirmLabel="Delete permanently"
        pending={busyId === deleteTarget?.id}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
