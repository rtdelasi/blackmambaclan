"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  BadgeCheck,
  Crown,
  Star,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";
import {
  ConfirmDialog,
  DataTable,
  StatusBadge,
  type DataTableColumn,
  type DataTableFilter,
} from "@/components/admin";
import { Avatar, Button, Checkbox, useToast } from "@/components/ui";
import {
  MEMBER_STATUS_VALUES,
  PLAYSTYLE_VALUES,
} from "@/lib/validation/member";
import {
  bulkDeactivateMembersAction,
  deleteMemberAction,
  reorderMemberAction,
  toggleMemberFlagAction,
  toggleMemberStatusAction,
} from "./actions";

export interface AdminMemberRow {
  id: string;
  slug: string;
  username: string;
  avatar_url: string | null;
  clan_role: string | null;
  playstyle: string | null;
  team_strength: number | null;
  status: string;
  is_featured: boolean;
  is_verified: boolean;
  is_gamer_of_month: boolean;
  sort_order: number;
}

interface MembersTableClientProps {
  rows: AdminMemberRow[];
  canDelete: boolean;
}

export function MembersTableClient({
  rows,
  canDelete,
}: MembersTableClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<AdminMemberRow | null>(
    null,
  );
  const [bulkOpen, setBulkOpen] = React.useState(false);

  function toggleSelect(id: string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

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
    await runRowAction(target.id, () => deleteMemberAction(target.id));
  }

  async function handleBulkDeactivate() {
    setBulkOpen(false);
    setBusyId("bulk");
    const result = await bulkDeactivateMembersAction(selectedIds);
    setBusyId(null);
    if (!result.ok) {
      toast({
        variant: "danger",
        title: "Bulk action failed",
        description: result.message,
      });
      return;
    }
    setSelectedIds([]);
    toast({ variant: "success", title: result.message ?? "Updated" });
    router.refresh();
  }

  const columns: DataTableColumn<AdminMemberRow>[] = [
    {
      key: "select",
      header: "Sel",
      render: (row) => (
        <Checkbox
          label={`Select ${row.username}`}
          checked={selectedIds.includes(row.id)}
          onChange={() => toggleSelect(row.id)}
          className="[&>span]:sr-only"
        />
      ),
    },
    {
      key: "username",
      header: "Player",
      searchValue: (row) =>
        `${row.username} ${row.clan_role ?? ""} ${row.slug}`,
      sortValue: (row) => row.username,
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar
            src={row.avatar_url}
            name={row.username}
            alt={row.username}
            size="sm"
          />
          <div className="min-w-0">
            <Link
              href={`/admin/members/${row.id}`}
              className="font-semibold text-white hover:underline"
            >
              {row.username}
            </Link>
            <p className="truncate text-xs text-muted">
              {row.clan_role || "Roster player"}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortValue: (row) => row.status,
      render: (row) => <StatusBadge status={row.status} />,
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
      key: "flags",
      header: "Highlights",
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <Button
            type="button"
            variant={row.is_featured ? "primary" : "ghost"}
            size="sm"
            disabled={busyId === row.id}
            aria-pressed={row.is_featured}
            title="Toggle featured"
            onClick={() =>
              runRowAction(row.id, () =>
                toggleMemberFlagAction(
                  row.id,
                  "is_featured",
                  !row.is_featured,
                ),
              )
            }
          >
            <Star className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Feat</span>
          </Button>
          <Button
            type="button"
            variant={row.is_verified ? "primary" : "ghost"}
            size="sm"
            disabled={busyId === row.id}
            aria-pressed={row.is_verified}
            title="Toggle verified"
            onClick={() =>
              runRowAction(row.id, () =>
                toggleMemberFlagAction(
                  row.id,
                  "is_verified",
                  !row.is_verified,
                ),
              )
            }
          >
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Ver</span>
          </Button>
          <Button
            type="button"
            variant={row.is_gamer_of_month ? "primary" : "ghost"}
            size="sm"
            disabled={busyId === row.id}
            aria-pressed={row.is_gamer_of_month}
            title="Set Gamer of the Month"
            onClick={() =>
              runRowAction(row.id, () =>
                toggleMemberFlagAction(
                  row.id,
                  "is_gamer_of_month",
                  !row.is_gamer_of_month,
                ),
              )
            }
          >
            <Crown className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">GOTM</span>
          </Button>
        </div>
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
            aria-label={`Move ${row.username} up`}
            onClick={() =>
              runRowAction(row.id, () => reorderMemberAction(row.id, "up"))
            }
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busyId === row.id}
            aria-label={`Move ${row.username} down`}
            onClick={() =>
              runRowAction(row.id, () => reorderMemberAction(row.id, "down"))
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
      render: (row) => {
        const isActive = row.status === "active";
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            <Button href={`/admin/members/${row.id}`} variant="secondary" size="sm">
              Edit
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={busyId === row.id}
              onClick={() =>
                runRowAction(row.id, () =>
                  toggleMemberStatusAction(
                    row.id,
                    isActive ? "inactive" : "active",
                  ),
                )
              }
            >
              {isActive ? (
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
                aria-label={`Delete ${row.username}`}
                onClick={() => setDeleteTarget(row)}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const filters: DataTableFilter<AdminMemberRow>[] = [
    {
      key: "status",
      label: "Status",
      options: [
        { value: "", label: "All statuses" },
        ...MEMBER_STATUS_VALUES.map((value) => ({
          value,
          label: value.charAt(0).toUpperCase() + value.slice(1),
        })),
      ],
      value: (row) => row.status,
    },
    {
      key: "playstyle",
      label: "Playstyle",
      options: [
        { value: "", label: "All playstyles" },
        ...PLAYSTYLE_VALUES.map((value) => ({
          value,
          label: value.replaceAll("_", " "),
        })),
      ],
      value: (row) => row.playstyle ?? "",
    },
  ];

  return (
    <div className="space-y-4">
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface-2 px-4 py-3">
          <p className="text-sm text-silver">
            {selectedIds.length} member(s) selected
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSelectedIds([])}
            >
              Clear
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={busyId === "bulk"}
              onClick={() => setBulkOpen(true)}
            >
              Deactivate selected
            </Button>
          </div>
        </div>
      )}

      <DataTable
        rows={rows}
        columns={columns}
        getRowKey={(row) => row.id}
        filters={filters}
        searchLabel="Search members"
        emptyTitle="No members found"
        emptyDescription="Add a clan member or adjust your filters."
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete member?"
        description={
          deleteTarget
            ? `Permanently delete ${deleteTarget.username}? Prefer deactivating if you want to keep match history.`
            : ""
        }
        confirmLabel="Delete permanently"
        pending={busyId === deleteTarget?.id}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />

      <ConfirmDialog
        open={bulkOpen}
        title="Deactivate selected members?"
        description={`Set ${selectedIds.length} selected member(s) to inactive?`}
        confirmLabel="Deactivate"
        pending={busyId === "bulk"}
        onCancel={() => setBulkOpen(false)}
        onConfirm={handleBulkDeactivate}
      />
    </div>
  );
}
