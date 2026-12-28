"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Eye, FileText } from "lucide-react";
import {
  ConfirmDialog,
  FormShell,
  ImageUploader,
  SlugField,
} from "@/components/admin";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Input,
  Textarea,
  useToast,
} from "@/components/ui";
import { renderSafeMarkdown } from "@/lib/utils/markdown";
import {
  checkAnnouncementSlugAvailability,
  deleteAnnouncementAction,
  saveAnnouncementAction,
} from "./actions";

export interface AnnouncementFormInitialData {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  coverUrl: string | null;
  isPinned: boolean;
  isPublished: boolean;
  publishAt: string;
}

interface AnnouncementFormProps {
  initial: AnnouncementFormInitialData;
  canDelete: boolean;
}

export function AnnouncementForm({
  initial,
  canDelete,
}: AnnouncementFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [title, setTitle] = React.useState(initial.title);
  const [slug, setSlug] = React.useState(initial.slug);
  const [body, setBody] = React.useState(initial.body);
  const [previewMode, setPreviewMode] = React.useState(false);
  const [dirty, setDirty] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const checkSlug = React.useCallback(
    (candidate: string) =>
      checkAnnouncementSlugAvailability(candidate, initial.id),
    [initial.id],
  );

  const sanitizedPreview = React.useMemo(
    () => renderSafeMarkdown(body),
    [body],
  );

  async function handleDelete() {
    if (!initial.id) return;
    setDeleting(true);
    const result = await deleteAnnouncementAction(initial.id);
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
    toast({ variant: "success", title: "Announcement deleted" });
    router.push("/admin/news");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <FormShell
        action={saveAnnouncementAction}
        cancelHref="/admin/news"
        submitLabel={initial.id ? "Save announcement" : "Create announcement"}
        dirty={dirty}
      >
        {(state) => (
          <div className="space-y-6" onChange={() => setDirty(true)}>
            {initial.id && (
              <input type="hidden" name="id" value={initial.id} />
            )}

            <Card>
              <CardHeader>
                <CardTitle>Announcement Details</CardTitle>
                <CardDescription>
                  Headline, URL slug, scheduling, and optional cover image.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <Input
                  name="title"
                  label="Headline"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  error={state.fieldErrors.title?.[0]}
                  required
                />
                <SlugField
                  value={slug}
                  sourceValue={title}
                  onChange={setSlug}
                  checkAvailability={checkSlug}
                  error={state.fieldErrors.slug?.[0]}
                />
                <div className="sm:col-span-2">
                  <Textarea
                    name="excerpt"
                    label="Excerpt (optional summary)"
                    defaultValue={initial.excerpt}
                    error={state.fieldErrors.excerpt?.[0]}
                    rows={2}
                  />
                </div>
                <Input
                  name="publishAt"
                  label="Schedule publish date/time (optional)"
                  type="datetime-local"
                  defaultValue={initial.publishAt}
                  error={state.fieldErrors.publishAt?.[0]}
                  hint="Leave blank to publish immediately when published."
                />
                <div className="space-y-3 pt-2">
                  <Checkbox
                    name="isPublished"
                    label="Published"
                    defaultChecked={initial.isPublished}
                  />
                  <Checkbox
                    name="isPinned"
                    label="Pin to top of news feed"
                    defaultChecked={initial.isPinned}
                  />
                </div>
                <div className="sm:col-span-2">
                  <ImageUploader
                    name="cover"
                    label="Cover image"
                    value={initial.coverUrl}
                    aspect="16/9"
                    maxBytes={5 * 1024 * 1024}
                    removeFieldName="removeCover"
                  />
                  {state.fieldErrors.cover?.[0] && (
                    <p role="alert" className="mt-1 text-sm text-danger">
                      {state.fieldErrors.cover[0]}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
                <div>
                  <CardTitle>Markdown Body</CardTitle>
                  <CardDescription>
                    Supports headings (#, ##, ###), **bold**, *italic*, lists,
                    quotes, and https links. Raw HTML is escaped.
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={!previewMode ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => setPreviewMode(false)}
                  >
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    Write
                  </Button>
                  <Button
                    type="button"
                    variant={previewMode ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => setPreviewMode(true)}
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    Preview
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className={previewMode ? "hidden" : "block"}>
                  <Textarea
                    name="body"
                    label="Body (Markdown)"
                    value={body}
                    onChange={(event) => setBody(event.target.value)}
                    error={state.fieldErrors.body?.[0]}
                    rows={12}
                    required
                  />
                </div>
                {previewMode && (
                  <div className="min-h-64 rounded-md border border-border bg-surface-2 p-4">
                    {body.trim().length === 0 ? (
                      <p className="text-sm text-muted">Nothing to preview yet.</p>
                    ) : (
                      <div
                        dangerouslySetInnerHTML={{ __html: sanitizedPreview }}
                      />
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </FormShell>

      {initial.id && canDelete && (
        <Card className="border-danger-border">
          <CardHeader>
            <CardTitle className="text-danger">Danger Zone</CardTitle>
            <CardDescription>
              Unpublishing hides this post without losing its slug or history.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => setDeleteOpen(true)}
            >
              Delete announcement permanently
            </Button>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={deleteOpen}
        title="Delete announcement?"
        description={`Permanently delete "${initial.title}"? This cannot be undone.`}
        confirmLabel="Delete announcement"
        pending={deleting}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
