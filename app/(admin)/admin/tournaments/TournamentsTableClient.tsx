"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import {
  ConfirmDialog,
  DataTable,
  StatusBadge,
  type DataTableColumn,
  type DataTableFilter,
} from "@/components/admin";
import { Button, useToast } from "@/components/ui";
import { formatShortDate } from "@/lib/utils/format";
import {
  deleteTournamentAction,
  toggleTournamentPublishedAction,
} from "./actions";

export interface AdminTournamentRow {
  id: string;
  slug: string;
  name: string;
  organizer: string | null;
  starts_on: string | null;
  result: string | null;
  is_published: boolean;
}

interface TournamentsTableClientProps {
  rows: AdminTournamentRow[];
  canDelete: boolean;
}

export function TournamentsTableClient({
  rows,
  canDelete,
}: TournamentsTableClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] =
    React.useState<AdminTournamentRow | null>(null);

  async function runRowAction(
    id: string,
    action: () => Promise<{ ok: boolean; message?: string }>,
  ) {
    setBusyId(id);
    const result = await action();
    setBusyId(null);
    if (!result.ok) {
      toast({
        variant: "danger",
        title: "Action failed",
        description: result.message,
      });
      return;
    }
    if (result.message) {
      toast({ variant: "success", title: result.message });
    }
    router.refresh();
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    await runRowAction(target.id, () => deleteTournamentAction(target.id));
  }

  const columns: DataTableColumn<AdminTournamentRow>[] = [
    {
      key: "name",
      header: "Tournament",
      searchValue: (row) =>
        `${row.name} ${row.organizer ?? ""} ${row.result ?? ""} ${row.slug}`,
      sortValue: (row) => row.name,
      render: (row) => (
        <div className="min-w-0">
          <Link
            href={`/admin/tournaments/${row.id}`}
            className="font-semibold text-white hover:underline"
          >
            {row.name}
          </Link>
          <p className="text-xs text-muted">
            {row.organizer || "Independent"} ·{" "}
            {row.starts_on ? formatShortDate(row.starts_on) : "TBD"}
          </p>
        </div>
      ),
    },
    {
      key: "result",
      header: "Result",
      render: (row) => (
        <span className="text-xs text-silver">{row.result || "—"}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortValue: (row) => (row.is_published ? "published" : "draft"),
      render: (row) => (
        <StatusBadge status={row.is_published ? "published" : "draft"} />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            href={`/admin/tournaments/${row.id}`}
            variant="secondary"
            size="sm"
          >
            Edit
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busyId === row.id}
            onClick={() =>
              runRowAction(row.id, () =>
                toggleTournamentPublishedAction(row.id, !row.is_published),
              )
            }
          >
            {row.is_published ? (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                Unpublish
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                Publish
              </>
            )}
          </Button>
          {canDelete && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={busyId === row.id}
              aria-label={`Delete ${row.name}`}
              onClick={() => setDeleteTarget(row)}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const filters: DataTableFilter<AdminTournamentRow>[] = [
    {
      key: "status",
      label: "Visibility",
      options: [
        { value: "", label: "All" },
        { value: "published", label: "Published" },
        { value: "draft", label: "Draft" },
      ],
      value: (row) => (row.is_published ? "published" : "draft"),
    },
  ];

  return (
    <>
      <DataTable
        rows={rows}
        columns={columns}
        getRowKey={(row) => row.id}
        filters={filters}
        searchLabel="Search tournaments"
        emptyTitle="No tournaments found"
        emptyDescription="Add a tournament or adjust your filters."
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete tournament?"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.name}"? This cannot be undone.`
            : ""
        }
        confirmLabel="Delete permanently"
        pending={busyId === deleteTarget?.id}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
}
