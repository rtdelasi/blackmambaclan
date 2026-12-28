"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog, FormShell } from "@/components/admin";
import {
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
import { deleteMediaAction, updateMediaItemAction } from "../actions";

interface MediaEditFormProps {
  initial: {
    id: string;
    kind: "image" | "video";
    title: string;
    caption: string;
    url: string;
    tournamentId: string;
    memberId: string;
    tags: string;
    isPublished: boolean;
  };
  tournaments: Array<{ id: string; name: string }>;
  members: Array<{ id: string; username: string }>;
  canDelete: boolean;
}

export function MediaEditForm({
  initial,
  tournaments,
  members,
  canDelete,
}: MediaEditFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [dirty, setDirty] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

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

  async function handleDelete() {
    setDeleting(true);
    const result = await deleteMediaAction(initial.id);
    setDeleting(false);
    setDeleteOpen(false);
    if (!result.ok) {
      toast({
        variant: "danger",
        title: "Delete failed",
        description: result.message,
      });
      return;
    }
    toast({ variant: "success", title: "Media item deleted" });
    router.push("/admin/media");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <FormShell
        action={updateMediaItemAction}
        cancelHref="/admin/media"
        submitLabel="Save media"
        dirty={dirty}
      >
        {(state) => (
          <div className="space-y-6" onChange={() => setDirty(true)}>
            <input type="hidden" name="id" value={initial.id} />

            <Card>
              <CardHeader>
                <CardTitle>Media Details</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                {initial.kind === "image" && (
                  <div className="sm:col-span-2">
                    {/* Admin preview for existing uploaded media image. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={initial.url}
                      alt={initial.title}
                      className="max-h-64 rounded-md border border-border object-contain"
                    />
                  </div>
                )}
                <Input
                  name="title"
                  label="Title"
                  defaultValue={initial.title}
                  error={state.fieldErrors.title?.[0]}
                  required
                />
                <Input
                  name="tags"
                  label="Tags (comma-separated)"
                  defaultValue={initial.tags}
                  error={state.fieldErrors.tags?.[0]}
                />
                {initial.kind === "video" && (
                  <div className="sm:col-span-2">
                    <Input
                      name="url"
                      type="url"
                      label="YouTube or TikTok URL"
                      defaultValue={initial.url}
                      error={state.fieldErrors.url?.[0]}
                      required
                    />
                  </div>
                )}
                <Select
                  name="tournamentId"
                  label="Linked tournament"
                  defaultValue={initial.tournamentId}
                  options={tournamentOptions}
                />
                <Select
                  name="memberId"
                  label="Linked player"
                  defaultValue={initial.memberId}
                  options={memberOptions}
                />
                <div className="sm:col-span-2">
                  <Textarea
                    name="caption"
                    label="Caption"
                    defaultValue={initial.caption}
                    error={state.fieldErrors.caption?.[0]}
                    rows={3}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Checkbox
                    name="isPublished"
                    label="Published on /media"
                    defaultChecked={initial.isPublished}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </FormShell>

      {canDelete && (
        <Card className="border-danger-border">
          <CardHeader>
            <CardTitle className="text-danger">Danger Zone</CardTitle>
            <CardDescription>
              Deleting removes the record and any uploaded file in storage.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => setDeleteOpen(true)}
            >
              Delete media permanently
            </Button>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={deleteOpen}
        title="Delete media item?"
        description={`Permanently delete "${initial.title}"?`}
        confirmLabel="Delete permanently"
        pending={deleting}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
