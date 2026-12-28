"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Trash2, UserCheck, UserX } from "lucide-react";
import {
  ConfirmDialog,
  DataTable,
  StatusBadge,
  type DataTableColumn,
  type DataTableFilter,
} from "@/components/admin";
import { Avatar, Button, useToast } from "@/components/ui";
import {
  deleteLeaderAction,
  reorderLeaderAction,
  toggleLeaderActiveAction,
} from "./actions";

export interface AdminLeaderRow {
  id: string;
  slug: string;
  alias: string;
  avatar_url: string | null;
  position: string;
  responsibilities: string[];
  sort_order: number;
  is_active: boolean;
}

interface LeadersTableClientProps {
  rows: AdminLeaderRow[];
  canDelete: boolean;
}

export function LeadersTableClient({
  rows,
  canDelete,
}: LeadersTableClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] =
    React.useState<AdminLeaderRow | null>(null);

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
    await runRowAction(target.id, () => deleteLeaderAction(target.id));
  }

  const columns: DataTableColumn<AdminLeaderRow>[] = [
    {
      key: "alias",
      header: "Leader",
      searchValue: (row) => `${row.alias} ${row.position} ${row.slug}`,
      sortValue: (row) => row.alias,
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar
            src={row.avatar_url}
            name={row.alias}
            alt={row.alias}
            size="sm"
          />
          <div className="min-w-0">
            <Link
              href={`/admin/leaders/${row.id}`}
              className="font-semibold text-white hover:underline"
            >
              {row.alias}
            </Link>
            <p className="truncate text-xs text-muted">{row.position}</p>
          </div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortValue: (row) => (row.is_active ? "active" : "inactive"),
      render: (row) => (
        <StatusBadge status={row.is_active ? "active" : "inactive"} />
      ),
    },
    {
      key: "responsibilities",
      header: "Responsibilities",
      render: (row) => (
        <span className="text-xs text-silver">
          {row.responsibilities.length} item(s)
        </span>
      ),
    },
    {
      key: "order",
      header: "Order",
      sortValue: (row) => row.sort_order,
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busyId === row.id}
            aria-label={`Move ${row.alias} up`}
            onClick={() =>
              runRowAction(row.id, () => reorderLeaderAction(row.id, "up"))
            }
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busyId === row.id}
            aria-label={`Move ${row.alias} down`}
            onClick={() =>
              runRowAction(row.id, () => reorderLeaderAction(row.id, "down"))
            }
          >
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Button href={`/admin/leaders/${row.id}`} variant="secondary" size="sm">
            Edit
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busyId === row.id}
            onClick={() =>
              runRowAction(row.id, () =>
                toggleLeaderActiveAction(row.id, !row.is_active),
              )
            }
          >
            {row.is_active ? (
              <>
                <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                Deactivate
              </>
            ) : (
              <>
                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Activate
              </>
            )}
          </Button>
          {canDelete && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={busyId === row.id}
              aria-label={`Delete ${row.alias}`}
              onClick={() => setDeleteTarget(row)}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const filters: DataTableFilter<AdminLeaderRow>[] = [
    {
      key: "status",
      label: "Status",
      options: [
        { value: "", label: "All" },
        { value: "active", label: "Active" },
        { value: "inactive", label: "Inactive" },
      ],
      value: (row) => (row.is_active ? "active" : "inactive"),
    },
  ];

  return (
    <>
      <DataTable
        rows={rows}
        columns={columns}
        getRowKey={(row) => row.id}
        filters={filters}
        searchLabel="Search leaders"
        emptyTitle="No leaders found"
        emptyDescription="Add a clan leader or adjust your filters."
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete leader?"
        description={
          deleteTarget
            ? `Permanently delete ${deleteTarget.alias}? This cannot be undone.`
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
