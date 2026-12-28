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
  Textarea,
  useToast,
} from "@/components/ui";
import {
  checkTournamentSlugAvailability,
  deleteTournamentAction,
  saveTournamentAction,
} from "./actions";

export interface TournamentFormInitialData {
  id?: string;
  name: string;
  slug: string;
  organizer: string;
  startsOn: string;
  endsOn: string;
  result: string;
  description: string;
  coverUrl: string | null;
  isPublished: boolean;
}

interface TournamentFormProps {
  initial: TournamentFormInitialData;
  canDelete: boolean;
}

export function TournamentForm({ initial, canDelete }: TournamentFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = React.useState(initial.name);
  const [slug, setSlug] = React.useState(initial.slug);
  const [dirty, setDirty] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const checkSlug = React.useCallback(
    (candidate: string) =>
      checkTournamentSlugAvailability(candidate, initial.id),
    [initial.id],
  );

  async function handleDelete() {
    if (!initial.id) return;
    setDeleting(true);
    const result = await deleteTournamentAction(initial.id);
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
    toast({ variant: "success", title: "Tournament deleted" });
    router.push("/admin/tournaments");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <FormShell
        action={saveTournamentAction}
        cancelHref="/admin/tournaments"
        submitLabel={initial.id ? "Save tournament" : "Create tournament"}
        dirty={dirty}
      >
        {(state) => (
          <div className="space-y-6" onChange={() => setDirty(true)}>
            {initial.id && (
              <input type="hidden" name="id" value={initial.id} />
            )}

            <Card>
              <CardHeader>
                <CardTitle>Tournament Details</CardTitle>
                <CardDescription>
                  Name, unique Hall of Fame slug, dates, result, and cover image.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <Input
                  name="name"
                  label="Tournament name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  error={state.fieldErrors.name?.[0]}
                  required
                />
                <SlugField
                  value={slug}
                  sourceValue={name}
                  onChange={setSlug}
                  checkAvailability={checkSlug}
                  error={state.fieldErrors.slug?.[0]}
                />
                <Input
                  name="organizer"
                  label="Organizer"
                  defaultValue={initial.organizer}
                  error={state.fieldErrors.organizer?.[0]}
                />
                <Input
                  name="result"
                  label="Clan result"
                  defaultValue={initial.result}
                  error={state.fieldErrors.result?.[0]}
                  placeholder="Champions, Runners-up, Top 4..."
                />
                <Input
                  name="startsOn"
                  label="Start date"
                  type="date"
                  defaultValue={initial.startsOn}
                  error={state.fieldErrors.startsOn?.[0]}
                />
                <Input
                  name="endsOn"
                  label="End date"
                  type="date"
                  defaultValue={initial.endsOn}
                  error={state.fieldErrors.endsOn?.[0]}
                />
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
                <div className="sm:col-span-2">
                  <Checkbox
                    name="isPublished"
                    label="Published on Hall of Fame"
                    defaultChecked={initial.isPublished}
                  />
                </div>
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
              Unpublishing hides this tournament without affecting linked achievements.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => setDeleteOpen(true)}
            >
              Delete tournament permanently
            </Button>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={deleteOpen}
        title="Delete tournament?"
        description={`Permanently delete "${initial.name}"? This cannot be undone.`}
        confirmLabel="Delete tournament"
        pending={deleting}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
