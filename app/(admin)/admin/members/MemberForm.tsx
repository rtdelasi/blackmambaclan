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
import {
  MEMBER_STATUS_VALUES,
  PLAYSTYLE_VALUES,
} from "@/lib/validation/member";
import {
  checkMemberSlugAvailability,
  deleteMemberAction,
  saveMemberAction,
} from "./actions";

export interface MemberFormInitialData {
  id?: string;
  username: string;
  slug: string;
  fullName: string;
  avatarUrl: string | null;
  clanRole: string;
  bio: string;
  playstyle: string;
  favoriteFormation: string;
  efootballId: string;
  showGameId: boolean;
  device: string;
  teamStrength: string;
  division: string;
  socialInstagram: string;
  socialTiktok: string;
  socialYoutube: string;
  socialWhatsapp: string;
  status: string;
  isFeatured: boolean;
  isVerified: boolean;
  isGamerOfMonth: boolean;
  joinedAt: string;
  sortOrder: number;
  achievementIds: string[];
}

interface MemberFormProps {
  initial: MemberFormInitialData;
  achievements: Array<{ id: string; title: string; achieved_on: string | null }>;
  canDelete: boolean;
  sourceApplicationId?: string | null;
}

const PLAYSTYLE_OPTIONS = [
  { value: "", label: "None / Flexible" },
  ...PLAYSTYLE_VALUES.map((value) => ({
    value,
    label: value.replaceAll("_", " "),
  })),
];

const STATUS_OPTIONS = MEMBER_STATUS_VALUES.map((value) => ({
  value,
  label: value.charAt(0).toUpperCase() + value.slice(1),
}));

export function MemberForm({
  initial,
  achievements,
  canDelete,
  sourceApplicationId = null,
}: MemberFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [username, setUsername] = React.useState(initial.username);
  const [slug, setSlug] = React.useState(initial.slug);
  const [dirty, setDirty] = React.useState(Boolean(sourceApplicationId));
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const checkSlug = React.useCallback(
    (candidate: string) => checkMemberSlugAvailability(candidate, initial.id),
    [initial.id],
  );

  async function handleDelete() {
    if (!initial.id) return;
    setDeleting(true);
    const result = await deleteMemberAction(initial.id);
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
    toast({ variant: "success", title: "Member deleted" });
    router.push("/admin/members");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <FormShell
        action={saveMemberAction}
        cancelHref="/admin/members"
        submitLabel={initial.id ? "Save member" : "Create member"}
        dirty={dirty}
      >
        {(state) => (
          <div
            className="space-y-6"
            onChange={() => setDirty(true)}
          >
            {initial.id && (
              <input type="hidden" name="id" value={initial.id} />
            )}
            {sourceApplicationId && (
              <input
                type="hidden"
                name="sourceApplicationId"
                value={sourceApplicationId}
              />
            )}

            <Card>
              <CardHeader>
                <CardTitle>Identity & Profile</CardTitle>
                <CardDescription>
                  Public gaming handle, URL slug, and optional private full name.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <Input
                  name="username"
                  label="Gaming username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  error={state.fieldErrors.username?.[0]}
                  required
                />
                <SlugField
                  value={slug}
                  sourceValue={username}
                  onChange={setSlug}
                  checkAvailability={checkSlug}
                  error={state.fieldErrors.slug?.[0]}
                />
                <Input
                  name="fullName"
                  label="Full name (private)"
                  defaultValue={initial.fullName}
                  error={state.fieldErrors.fullName?.[0]}
                  hint="Never shown on public pages."
                />
                <Input
                  name="clanRole"
                  label="Clan role"
                  defaultValue={initial.clanRole}
                  error={state.fieldErrors.clanRole?.[0]}
                  placeholder="e.g. Striker Lead"
                />
                <div className="sm:col-span-2">
                  <Textarea
                    name="bio"
                    label="Bio"
                    defaultValue={initial.bio}
                    error={state.fieldErrors.bio?.[0]}
                    rows={4}
                  />
                </div>
                <div className="sm:col-span-2">
                  <ImageUploader
                    name="avatar"
                    label="Player avatar"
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
                <CardTitle>eFootball Details</CardTitle>
                <CardDescription>
                  Playstyle, formation, division, and optional in-game ID visibility.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <Select
                  name="playstyle"
                  label="Playstyle"
                  defaultValue={initial.playstyle}
                  options={PLAYSTYLE_OPTIONS}
                  error={state.fieldErrors.playstyle?.[0]}
                />
                <Input
                  name="favoriteFormation"
                  label="Favorite formation"
                  defaultValue={initial.favoriteFormation}
                  error={state.fieldErrors.favoriteFormation?.[0]}
                  placeholder="4-2-3-1"
                />
                <Input
                  name="efootballId"
                  label="eFootball ID"
                  defaultValue={initial.efootballId}
                  error={state.fieldErrors.efootballId?.[0]}
                />
                <Input
                  name="device"
                  label="Device"
                  defaultValue={initial.device}
                  error={state.fieldErrors.device?.[0]}
                />
                <Input
                  name="teamStrength"
                  label="Team strength"
                  type="number"
                  min={0}
                  max={5000}
                  defaultValue={initial.teamStrength}
                  error={state.fieldErrors.teamStrength?.[0]}
                />
                <Input
                  name="division"
                  label="Division"
                  defaultValue={initial.division}
                  error={state.fieldErrors.division?.[0]}
                />
                <div className="sm:col-span-2">
                  <Checkbox
                    name="showGameId"
                    label="Display eFootball ID on public profile"
                    defaultChecked={initial.showGameId}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Social Links</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <Input
                  name="socialInstagram"
                  label="Instagram"
                  defaultValue={initial.socialInstagram}
                />
                <Input
                  name="socialTiktok"
                  label="TikTok"
                  defaultValue={initial.socialTiktok}
                />
                <Input
                  name="socialYoutube"
                  label="YouTube"
                  defaultValue={initial.socialYoutube}
                />
                <Input
                  name="socialWhatsapp"
                  label="WhatsApp (admin reference)"
                  defaultValue={initial.socialWhatsapp}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Roster Status & Highlights</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-3">
                <Select
                  name="status"
                  label="Status"
                  defaultValue={initial.status}
                  options={STATUS_OPTIONS}
                  error={state.fieldErrors.status?.[0]}
                />
                <Input
                  name="joinedAt"
                  label="Joined date"
                  type="date"
                  defaultValue={initial.joinedAt}
                  error={state.fieldErrors.joinedAt?.[0]}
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
                <div className="space-y-3 sm:col-span-3">
                  <Checkbox
                    name="isFeatured"
                    label="Featured on homepage carousel"
                    defaultChecked={initial.isFeatured}
                  />
                  <Checkbox
                    name="isVerified"
                    label="Verified clan player badge"
                    defaultChecked={initial.isVerified}
                  />
                  <Checkbox
                    name="isGamerOfMonth"
                    label="Gamer of the Month (clears any previous winner)"
                    defaultChecked={initial.isGamerOfMonth}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Linked Achievements</CardTitle>
                <CardDescription>
                  Select trophies and honors earned by this player.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {achievements.length === 0 ? (
                  <p className="text-sm text-muted">No achievements created yet.</p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {achievements.map((achievement) => (
                      <Checkbox
                        key={achievement.id}
                        name="achievementIds"
                        value={achievement.id}
                        label={
                          achievement.achieved_on
                            ? `${achievement.title} (${achievement.achieved_on.slice(0, 4)})`
                            : achievement.title
                        }
                        defaultChecked={initial.achievementIds.includes(
                          achievement.id,
                        )}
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
              Deactivating a member is preferred. Permanently deleting removes
              the member and their avatar file.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => setDeleteOpen(true)}
            >
              Delete member permanently
            </Button>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={deleteOpen}
        title="Delete member?"
        description={`Permanently delete ${initial.username}? This cannot be undone.`}
        confirmLabel="Delete member"
        pending={deleting}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
