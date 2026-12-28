"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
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
import {
  checkLeaderSlugAvailability,
  deleteLeaderAction,
  saveLeaderAction,
} from "./actions";

export interface LeaderFormInitialData {
  id?: string;
  alias: string;
  slug: string;
  fullName: string;
  avatarUrl: string | null;
  position: string;
  bio: string;
  responsibilities: string[];
  experience: string;
  statement: string;
  memberId: string;
  sortOrder: number;
  isActive: boolean;
}

interface LeaderFormProps {
  initial: LeaderFormInitialData;
  members: Array<{ id: string; username: string }>;
  canDelete: boolean;
}

export function LeaderForm({ initial, members, canDelete }: LeaderFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [alias, setAlias] = React.useState(initial.alias);
  const [slug, setSlug] = React.useState(initial.slug);
  const [responsibilities, setResponsibilities] = React.useState<string[]>(
    initial.responsibilities.length > 0 ? initial.responsibilities : [""],
  );
  const [dirty, setDirty] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const checkSlug = React.useCallback(
    (candidate: string) => checkLeaderSlugAvailability(candidate, initial.id),
    [initial.id],
  );

  const memberOptions = React.useMemo(
    () => [
      { value: "", label: "No linked member profile" },
      ...members.map((member) => ({
        value: member.id,
        label: member.username,
      })),
    ],
    [members],
  );

  function addResponsibility() {
    setDirty(true);
    setResponsibilities((current) => [...current, ""]);
  }

  function updateResponsibility(index: number, value: string) {
    setDirty(true);
    setResponsibilities((current) =>
      current.map((item, idx) => (idx === index ? value : item)),
    );
  }

  function removeResponsibility(index: number) {
    setDirty(true);
    setResponsibilities((current) =>
      current.length <= 1 ? [""] : current.filter((_, idx) => idx !== index),
    );
  }

  async function handleDelete() {
    if (!initial.id) return;
    setDeleting(true);
    const result = await deleteLeaderAction(initial.id);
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
    toast({ variant: "success", title: "Leader deleted" });
    router.push("/admin/leaders");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <FormShell
        action={saveLeaderAction}
        cancelHref="/admin/leaders"
        submitLabel={initial.id ? "Save leader" : "Create leader"}
        dirty={dirty}
      >
        {(state) => (
          <div className="space-y-6" onChange={() => setDirty(true)}>
            {initial.id && (
              <input type="hidden" name="id" value={initial.id} />
            )}

            <Card>
              <CardHeader>
                <CardTitle>Leader Profile</CardTitle>
                <CardDescription>
                  Public alias, leadership position, and optional player link.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <Input
                  name="alias"
                  label="Leader alias"
                  value={alias}
                  onChange={(event) => setAlias(event.target.value)}
                  error={state.fieldErrors.alias?.[0]}
                  required
                />
                <SlugField
                  value={slug}
                  sourceValue={alias}
                  onChange={setSlug}
                  checkAvailability={checkSlug}
                  error={state.fieldErrors.slug?.[0]}
                />
                <Input
                  name="position"
                  label="Position"
                  defaultValue={initial.position}
                  error={state.fieldErrors.position?.[0]}
                  placeholder="Founder, Captain, Vice Captain..."
                  required
                />
                <Input
                  name="fullName"
                  label="Full name (private)"
                  defaultValue={initial.fullName}
                  error={state.fieldErrors.fullName?.[0]}
                />
                <Select
                  name="memberId"
                  label="Linked member profile"
                  defaultValue={initial.memberId}
                  options={memberOptions}
                  error={state.fieldErrors.memberId?.[0]}
                />
                <Input
                  name="sortOrder"
                  label="Sort order"
                  type="number"
                  min={0}
                  max={9999}
                  defaultValue={String(initial.sortOrder)}
                  error={state.fieldErrors.sortOrder?.[0]}
                />
                <div className="sm:col-span-2">
                  <Checkbox
                    name="isActive"
                    label="Active leader (visible on public leadership page)"
                    defaultChecked={initial.isActive}
                  />
                </div>
                <div className="sm:col-span-2">
                  <ImageUploader
                    name="avatar"
                    label="Leader portrait"
                    value={initial.avatarUrl}
                    aspect="4/5"
                  />
                  {state.fieldErrors.avatar?.[0] && (
                    <p role="alert" className="mt-1 text-sm text-danger">
                      {state.fieldErrors.avatar[0]}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Bio, Statement & Experience</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  name="bio"
                  label="Biography"
                  defaultValue={initial.bio}
                  error={state.fieldErrors.bio?.[0]}
                  rows={4}
                />
                <Textarea
                  name="experience"
                  label="Competitive & leadership experience"
                  defaultValue={initial.experience}
                  error={state.fieldErrors.experience?.[0]}
                  rows={3}
                />
                <Textarea
                  name="statement"
                  label="Leadership statement (pull quote)"
                  defaultValue={initial.statement}
                  error={state.fieldErrors.statement?.[0]}
                  rows={2}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div>
                  <CardTitle>Responsibilities</CardTitle>
                  <CardDescription>
                    Add each leadership responsibility as a separate item.
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={addResponsibility}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add item
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {responsibilities.map((item, index) => (
                  <div key={index} className="flex items-end gap-2">
                    <div className="flex-1">
                      <Input
                        name="responsibilities"
                        label={`Responsibility ${index + 1}`}
                        value={item}
                        onChange={(event) =>
                          updateResponsibility(index, event.target.value)
                        }
                        placeholder="e.g. Tournament scheduling & scrims"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove responsibility ${index + 1}`}
                      onClick={() => removeResponsibility(index)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                ))}
                {state.fieldErrors.responsibilities?.[0] && (
                  <p role="alert" className="text-sm text-danger">
                    {state.fieldErrors.responsibilities[0]}
                  </p>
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
              Deactivating a leader is preferred over permanent deletion.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => setDeleteOpen(true)}
            >
              Delete leader permanently
            </Button>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={deleteOpen}
        title="Delete leader?"
        description={`Permanently delete ${initial.alias}? This cannot be undone.`}
        confirmLabel="Delete leader"
        pending={deleting}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
