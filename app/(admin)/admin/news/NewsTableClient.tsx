"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Pin, Trash2 } from "lucide-react";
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
  deleteAnnouncementAction,
  toggleAnnouncementFlagAction,
} from "./actions";

export interface AdminAnnouncementRow {
  id: string;
  slug: string;
  title: string;
  is_pinned: boolean;
  is_published: boolean;
  publish_at: string | null;
  created_at: string;
}

interface NewsTableClientProps {
  rows: AdminAnnouncementRow[];
  canDelete: boolean;
}

function getAnnouncementStatus(row: AdminAnnouncementRow) {
  if (!row.is_published) return "draft";
  if (row.publish_at && new Date(row.publish_at).getTime() > Date.now()) {
    return "scheduled";
  }
  return "published";
}

export function NewsTableClient({ rows, canDelete }: NewsTableClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] =
    React.useState<AdminAnnouncementRow | null>(null);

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
    await runRowAction(target.id, () => deleteAnnouncementAction(target.id));
  }

  const columns: DataTableColumn<AdminAnnouncementRow>[] = [
    {
      key: "title",
      header: "Announcement",
      searchValue: (row) => `${row.title} ${row.slug}`,
      sortValue: (row) => row.title,
      render: (row) => (
        <div className="min-w-0">
          <Link
            href={`/admin/news/${row.id}`}
            className="font-semibold text-white hover:underline"
          >
            {row.title}
          </Link>
          <p className="text-xs text-muted">
            {row.publish_at
              ? `Publish: ${formatShortDate(row.publish_at)}`
              : `Created: ${formatShortDate(row.created_at)}`}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortValue: (row) => getAnnouncementStatus(row),
      render: (row) => <StatusBadge status={getAnnouncementStatus(row)} />,
    },
    {
      key: "toggles",
      header: "Toggles",
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <Button
            type="button"
            variant={row.is_published ? "primary" : "ghost"}
            size="sm"
            disabled={busyId === row.id}
            onClick={() =>
              runRowAction(row.id, () =>
                toggleAnnouncementFlagAction(
                  row.id,
                  "is_published",
                  !row.is_published,
                ),
              )
            }
          >
            {row.is_published ? (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {row.is_published ? "Published" : "Draft"}
          </Button>
          <Button
            type="button"
            variant={row.is_pinned ? "primary" : "ghost"}
            size="sm"
            disabled={busyId === row.id}
            onClick={() =>
              runRowAction(row.id, () =>
                toggleAnnouncementFlagAction(
                  row.id,
                  "is_pinned",
                  !row.is_pinned,
                ),
              )
            }
          >
            <Pin className="h-3.5 w-3.5" aria-hidden="true" />
            Pin
          </Button>
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button href={`/admin/news/${row.id}`} variant="secondary" size="sm">
            Edit
          </Button>
          {canDelete && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={busyId === row.id}
              aria-label={`Delete ${row.title}`}
              onClick={() => setDeleteTarget(row)}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const filters: DataTableFilter<AdminAnnouncementRow>[] = [
    {
      key: "status",
      label: "Status",
      options: [
        { value: "", label: "All" },
        { value: "published", label: "Published" },
        { value: "scheduled", label: "Scheduled" },
        { value: "draft", label: "Draft" },
      ],
      value: (row) => getAnnouncementStatus(row),
    },
  ];

  return (
    <>
      <DataTable
        rows={rows}
        columns={columns}
        getRowKey={(row) => row.id}
        filters={filters}
        searchLabel="Search announcements"
        emptyTitle="No announcements yet"
        emptyDescription="Create an announcement or adjust your filters."
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete announcement?"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.title}"? This cannot be undone.`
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
