"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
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
  Select,
  Textarea,
  useToast,
} from "@/components/ui";
import { ACHIEVEMENT_CATEGORY_VALUES } from "@/lib/validation/achievement";
import {
  checkAchievementSlugAvailability,
  deleteAchievementAction,
  saveAchievementAction,
} from "./actions";

export interface AchievementFormInitialData {
  id?: string;
  title: string;
  slug: string;
  description: string;
  achievedOn: string;
  category: string;
  tournamentId: string;
  imageUrl: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  memberIds: string[];
}

interface AchievementFormProps {
  initial: AchievementFormInitialData;
  tournaments: Array<{ id: string; name: string }>;
  members: Array<{ id: string; username: string }>;
  canDelete: boolean;
}

const CATEGORY_OPTIONS = ACHIEVEMENT_CATEGORY_VALUES.map((value) => ({
  value,
  label: value.charAt(0).toUpperCase() + value.slice(1),
}));

export function AchievementForm({
  initial,
  tournaments,
  members,
  canDelete,
}: AchievementFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [title, setTitle] = React.useState(initial.title);
  const [slug, setSlug] = React.useState(initial.slug);
  const [dirty, setDirty] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const checkSlug = React.useCallback(
    (candidate: string) =>
      checkAchievementSlugAvailability(candidate, initial.id),
    [initial.id],
  );

  const tournamentOptions = React.useMemo(
    () => [
      { value: "", label: "No linked tournament" },
      ...tournaments.map((item) => ({ value: item.id, label: item.name })),
    ],
    [tournaments],
  );

  async function handleDelete() {
    if (!initial.id) return;
    setDeleting(true);
    const result = await deleteAchievementAction(initial.id);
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
    toast({ variant: "success", title: "Achievement deleted" });
    router.push("/admin/achievements");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <FormShell
        action={saveAchievementAction}
        cancelHref="/admin/achievements"
        submitLabel={initial.id ? "Save achievement" : "Create achievement"}
        dirty={dirty}
      >
        {(state) => (
          <div className="space-y-6" onChange={() => setDirty(true)}>
            {initial.id && (
              <input type="hidden" name="id" value={initial.id} />
            )}

            <Card>
              <CardHeader>
                <CardTitle>Achievement Details</CardTitle>
                <CardDescription>
                  Title, unique Hall of Fame slug, category, and cover image.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <Input
                  name="title"
                  label="Title"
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
                <Select
                  name="category"
                  label="Category"
                  defaultValue={initial.category}
                  options={CATEGORY_OPTIONS}
                  error={state.fieldErrors.category?.[0]}
                />
                <Input
                  name="achievedOn"
                  label="Achieved on"
                  type="date"
                  defaultValue={initial.achievedOn}
                  error={state.fieldErrors.achievedOn?.[0]}
                />
                <div className="sm:col-span-2">
                  <Select
                    name="tournamentId"
                    label="Linked tournament"
                    defaultValue={initial.tournamentId}
                    options={tournamentOptions}
                    error={state.fieldErrors.tournamentId?.[0]}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Textarea
                    name="description"
                    label="Description"
                    defaultValue={initial.description}
                    error={state.fieldErrors.description?.[0]}
                    rows={4}
                  />
                </div>
                <div className="sm:col-span-2">
                  <ImageUploader
                    name="image"
                    label="Cover image"
                    value={initial.imageUrl}
                    aspect="16/9"
                    maxBytes={5 * 1024 * 1024}
                    removeFieldName="removeImage"
                  />
                  {state.fieldErrors.image?.[0] && (
                    <p role="alert" className="mt-1 text-sm text-danger">
                      {state.fieldErrors.image[0]}
                    </p>
                  )}
                </div>
                <div className="space-y-3 sm:col-span-2">
                  <Checkbox
                    name="isPublished"
                    label="Published on Hall of Fame"
                    defaultChecked={initial.isPublished}
                  />
                  <Checkbox
                    name="isFeatured"
                    label="Featured in Hall of Fame spotlight"
                    defaultChecked={initial.isFeatured}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Attached Members</CardTitle>
                <CardDescription>
                  Select all players who contributed to this achievement.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {members.length === 0 ? (
                  <p className="text-sm text-muted">No members created yet.</p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {members.map((member) => (
                      <Checkbox
                        key={member.id}
                        name="memberIds"
                        value={member.id}
                        label={member.username}
                        defaultChecked={initial.memberIds.includes(member.id)}
                      />
                    ))}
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
              Unpublishing hides this achievement without losing member links.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => setDeleteOpen(true)}
            >
              Delete achievement permanently
            </Button>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={deleteOpen}
        title="Delete achievement?"
        description={`Permanently delete "${initial.title}"? This cannot be undone.`}
        confirmLabel="Delete achievement"
        pending={deleting}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
