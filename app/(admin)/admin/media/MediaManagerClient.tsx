"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Film, ImagePlus, Trash2 } from "lucide-react";
import {
  ConfirmDialog,
  DataTable,
  FormShell,
  StatusBadge,
  type DataTableColumn,
  type DataTableFilter,
} from "@/components/admin";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Input,
  Select,
  Textarea,
  useToast,
} from "@/components/ui";
import { formatShortDate } from "@/lib/utils/format";
import {
  createMediaVideoAction,
  deleteMediaAction,
  toggleMediaPublishedAction,
  uploadMediaImagesAction,
} from "./actions";

export interface AdminMediaRow {
  id: string;
  kind: "image" | "video";
  title: string;
  url: string;
  tags: string[];
  is_published: boolean;
  created_at: string;
}

interface MediaManagerClientProps {
  rows: AdminMediaRow[];
  tournaments: Array<{ id: string; name: string }>;
  members: Array<{ id: string; username: string }>;
  canDelete: boolean;
}

export function MediaManagerClient({
  rows,
  tournaments,
  members,
  canDelete,
}: MediaManagerClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [mode, setMode] = React.useState<"images" | "video">("images");
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] =
    React.useState<AdminMediaRow | null>(null);

  const tournamentOptions = React.useMemo(
    () => [
      { value: "", label: "No linked tournament" },
      ...tournaments.map((item) => ({ value: item.id, label: item.name })),
    ],
    [tournaments],
  );

  const memberOptions = React.useMemo(
    () => [
      { value: "", label: "No linked player" },
      ...members.map((item) => ({ value: item.id, label: item.username })),
    ],
    [members],
  );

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
    await runRowAction(target.id, () => deleteMediaAction(target.id));
  }

  const columns: DataTableColumn<AdminMediaRow>[] = [
    {
      key: "title",
      header: "Media",
      searchValue: (row) => `${row.title} ${row.tags.join(" ")}`,
      sortValue: (row) => row.title,
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.kind === "image" ? (
            // Admin thumbnail preview for uploaded image URL.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={row.url}
              alt={row.title}
              className="h-12 w-16 shrink-0 rounded border border-border object-cover"
            />
          ) : (
            <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded border border-border bg-surface-2 text-silver">
              <Film className="h-5 w-5" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0">
            <Link
              href={`/admin/media/${row.id}`}
              className="font-semibold text-white hover:underline"
            >
              {row.title}
            </Link>
            <p className="text-xs text-muted">
              {formatShortDate(row.created_at)}
              {row.tags.length > 0 ? ` · ${row.tags.join(", ")}` : ""}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "kind",
      header: "Type",
      sortValue: (row) => row.kind,
      render: (row) => <Badge variant="outline">{row.kind}</Badge>,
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
            href={`/admin/media/${row.id}`}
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
                toggleMediaPublishedAction(row.id, !row.is_published),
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

  const filters: DataTableFilter<AdminMediaRow>[] = [
    {
      key: "kind",
      label: "Type",
      options: [
        { value: "", label: "All types" },
        { value: "image", label: "Images" },
        { value: "video", label: "Videos" },
      ],
      value: (row) => row.kind,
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
    <div className="space-y-8">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
          <div>
            <CardTitle>Add Media</CardTitle>
            <CardDescription>
              Upload multiple images (max 5 MB each) or add a validated YouTube/TikTok link.
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={mode === "images" ? "primary" : "secondary"}
              size="sm"
              onClick={() => setMode("images")}
            >
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              Upload images
            </Button>
            <Button
              type="button"
              variant={mode === "video" ? "primary" : "secondary"}
              size="sm"
              onClick={() => setMode("video")}
            >
              <Film className="h-4 w-4" aria-hidden="true" />
              Add video link
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {mode === "images" ? (
            <FormShell
              action={uploadMediaImagesAction}
              submitLabel="Upload images"
              dirty={false}
            >
              {(state) => (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Input
                      name="files"
                      type="file"
                      label="Select images (up to 10)"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      error={state.fieldErrors.files?.[0]}
                      hint="JPEG, PNG, or WebP. Max 5 MB per file."
                      className="file:mr-3 file:rounded file:border-0 file:bg-surface-3 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white"
                      required
                    />
                  </div>
                  <Input
                    name="title"
                    label="Title (optional, uses filename if blank)"
                    error={state.fieldErrors.title?.[0]}
                  />
                  <Input
                    name="tags"
                    label="Tags (comma-separated)"
                    placeholder="tournament, highlights, finals"
                    error={state.fieldErrors.tags?.[0]}
                  />
                  <Select
                    name="tournamentId"
                    label="Linked tournament"
                    options={tournamentOptions}
                  />
                  <Select
                    name="memberId"
                    label="Linked player"
                    options={memberOptions}
                  />
                  <div className="sm:col-span-2">
                    <Textarea name="caption" label="Caption" rows={2} />
                  </div>
                  <div className="sm:col-span-2">
                    <Checkbox
                      name="isPublished"
                      label="Publish immediately"
                      defaultChecked
                    />
                  </div>
                </div>
              )}
            </FormShell>
          ) : (
            <FormShell
              action={createMediaVideoAction}
              submitLabel="Save video link"
              dirty={false}
            >
              {(state) => (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    name="title"
                    label="Video title"
                    error={state.fieldErrors.title?.[0]}
                    required
                  />
                  <Input
                    name="url"
                    type="url"
                    label="YouTube or TikTok URL"
                    placeholder="https://www.youtube.com/watch?v=..."
                    error={state.fieldErrors.url?.[0]}
                    required
                  />
                  <Input
                    name="tags"
                    label="Tags (comma-separated)"
                    placeholder="goals, highlights"
                    error={state.fieldErrors.tags?.[0]}
                  />
                  <Select
                    name="tournamentId"
                    label="Linked tournament"
                    options={tournamentOptions}
                  />
                  <Select
                    name="memberId"
                    label="Linked player"
                    options={memberOptions}
                  />
                  <div className="sm:col-span-2">
                    <Textarea name="caption" label="Caption" rows={2} />
                  </div>
                  <div className="sm:col-span-2">
                    <Checkbox
                      name="isPublished"
                      label="Publish immediately"
                      defaultChecked
                    />
                  </div>
                </div>
              )}
            </FormShell>
          )}
        </CardContent>
      </Card>

      <DataTable
        rows={rows}
        columns={columns}
        getRowKey={(row) => row.id}
        filters={filters}
        searchLabel="Search media"
        emptyTitle="No media items yet"
        emptyDescription="Upload images or add a video link above."
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete media item?"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.title}"? Uploaded files will be removed from storage.`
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
