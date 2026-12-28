"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Star, Trash2 } from "lucide-react";
import {
  ConfirmDialog,
  DataTable,
  StatusBadge,
  type DataTableColumn,
  type DataTableFilter,
} from "@/components/admin";
import { Button, useToast } from "@/components/ui";
import { formatShortDate } from "@/lib/utils/format";
import { ACHIEVEMENT_CATEGORY_VALUES } from "@/lib/validation/achievement";
import {
  deleteAchievementAction,
  toggleAchievementFlagAction,
} from "./actions";

export interface AdminAchievementRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  achieved_on: string | null;
  is_featured: boolean;
  is_published: boolean;
}

interface AchievementsTableClientProps {
  rows: AdminAchievementRow[];
  canDelete: boolean;
}

export function AchievementsTableClient({
  rows,
  canDelete,
}: AchievementsTableClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] =
    React.useState<AdminAchievementRow | null>(null);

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
    await runRowAction(target.id, () => deleteAchievementAction(target.id));
  }

  const columns: DataTableColumn<AdminAchievementRow>[] = [
    {
      key: "title",
      header: "Achievement",
      searchValue: (row) => `${row.title} ${row.slug} ${row.category}`,
      sortValue: (row) => row.title,
      render: (row) => (
        <div className="min-w-0">
          <Link
            href={`/admin/achievements/${row.id}`}
            className="font-semibold text-white hover:underline"
          >
            {row.title}
          </Link>
          <p className="text-xs capitalize text-muted">
            {row.category} ·{" "}
            {row.achieved_on ? formatShortDate(row.achieved_on) : "No date"}
          </p>
        </div>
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
                toggleAchievementFlagAction(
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
            variant={row.is_featured ? "primary" : "ghost"}
            size="sm"
            disabled={busyId === row.id}
            onClick={() =>
              runRowAction(row.id, () =>
                toggleAchievementFlagAction(
                  row.id,
                  "is_featured",
                  !row.is_featured,
                ),
              )
            }
          >
            <Star className="h-3.5 w-3.5" aria-hidden="true" />
            Featured
          </Button>
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button
            href={`/admin/achievements/${row.id}`}
            variant="secondary"
            size="sm"
          >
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

  const filters: DataTableFilter<AdminAchievementRow>[] = [
    {
      key: "category",
      label: "Category",
      options: [
        { value: "", label: "All categories" },
        ...ACHIEVEMENT_CATEGORY_VALUES.map((value) => ({
          value,
          label: value.charAt(0).toUpperCase() + value.slice(1),
        })),
      ],
      value: (row) => row.category,
    },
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
        searchLabel="Search achievements"
        emptyTitle="No achievements found"
        emptyDescription="Create an achievement or adjust your filters."
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete achievement?"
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
