"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Trash2, UserPlus } from "lucide-react";
import { ConfirmDialog, FormShell, StatusBadge } from "@/components/admin";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Select,
  Textarea,
  useToast,
} from "@/components/ui";
import { formatShortDate } from "@/lib/utils/format";
import { APPLICATION_STATUS_VALUES } from "@/lib/validation/applicationReview";
import {
  deleteApplicationAction,
  updateApplicationReviewAction,
} from "../actions";

export interface ApplicationDetailRecord {
  id: string;
  gaming_username: string;
  efootball_id: string | null;
  contact_whatsapp: string;
  contact_email: string | null;
  country: string | null;
  competitive_level: string;
  division: string | null;
  team_strength: number | null;
  preferred_playstyle: string | null;
  preferred_formation: string | null;
  experience: string | null;
  why_join: string | null;
  extra_info: string | null;
  status: string;
  reviewer_notes: string | null;
  reviewed_at: string | null;
  created_at: string;
}

interface ApplicationDetailClientProps {
  application: ApplicationDetailRecord;
  canDelete: boolean;
}

const STATUS_OPTIONS = APPLICATION_STATUS_VALUES.map((value) => ({
  value,
  label: value.charAt(0).toUpperCase() + value.slice(1),
}));

export function ApplicationDetailClient({
  application,
  canDelete,
}: ApplicationDetailClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [dirty, setDirty] = React.useState(false);
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const templates = React.useMemo(
    () => [
      {
        key: "accepted",
        label: "Accepted reply",
        text: `Hey ${application.gaming_username}, welcome to Black Mamba Clan! Your application has been accepted. Reply here so we can add you to the squad group and schedule your onboarding scrim.`,
      },
      {
        key: "waitlisted",
        label: "Waitlisted reply",
        text: `Hey ${application.gaming_username}, thanks for applying to Black Mamba Clan. We liked your profile and placed you on our waitlist for the next roster opening. Keep sharpening your game and we'll reach out soon.`,
      },
      {
        key: "rejected",
        label: "Rejected reply",
        text: `Hey ${application.gaming_username}, thank you for applying to Black Mamba Clan. We aren't able to offer a roster spot right now, but you're welcome to reapply next season once you build more competitive experience.`,
      },
    ],
    [application.gaming_username],
  );

  async function copyTemplate(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast({ variant: "success", title: "WhatsApp template copied" });
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      toast({
        variant: "danger",
        title: "Copy failed",
        description: "Could not access clipboard.",
      });
    }
  }

  async function handleDelete() {
    setDeleting(true);
    const result = await deleteApplicationAction(application.id);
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
    toast({ variant: "success", title: "Application deleted" });
    router.push("/admin/applications");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <StatusBadge status={application.status} />
          <span className="text-xs text-muted">
            Submitted {formatShortDate(application.created_at)}
          </span>
        </div>
        <Button
          href={`/admin/members/new?fromApplication=${application.id}`}
          size="sm"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Convert to member
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Applicant Profile & Contact</CardTitle>
            <CardDescription>
              Private contact details are visible only to Admins and Super Admins.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted">Gaming username</dt>
                <dd className="font-semibold text-white">
                  {application.gaming_username}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">WhatsApp</dt>
                <dd className="font-mono text-white">
                  {application.contact_whatsapp}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Email</dt>
                <dd className="text-silver">
                  {application.contact_email || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">eFootball ID</dt>
                <dd className="font-mono text-silver">
                  {application.efootball_id || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Country</dt>
                <dd className="text-silver">{application.country || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Competitive level</dt>
                <dd className="capitalize text-silver">
                  {application.competitive_level}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Division</dt>
                <dd className="text-silver">{application.division || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Team strength</dt>
                <dd className="font-mono text-silver">
                  {application.team_strength ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Preferred playstyle</dt>
                <dd className="capitalize text-silver">
                  {application.preferred_playstyle?.replaceAll("_", " ") || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Preferred formation</dt>
                <dd className="text-silver">
                  {application.preferred_formation || "—"}
                </dd>
              </div>
            </dl>
            <div className="mt-5 space-y-4 border-t border-border pt-4 text-sm">
              <div>
                <p className="text-xs text-muted">Experience</p>
                <p className="mt-1 whitespace-pre-wrap text-silver">
                  {application.experience || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Why join Black Mamba Clan</p>
                <p className="mt-1 whitespace-pre-wrap text-silver">
                  {application.why_join || "—"}
                </p>
              </div>
              {application.extra_info && (
                <div>
                  <p className="text-xs text-muted">Additional notes</p>
                  <p className="mt-1 whitespace-pre-wrap text-silver">
                    {application.extra_info}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Review Decision</CardTitle>
              <CardDescription>
                Update application status and private staff notes.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormShell
                action={updateApplicationReviewAction}
                cancelHref="/admin/applications"
                submitLabel="Save review"
                dirty={dirty}
              >
                {(state) => (
                  <div className="space-y-4" onChange={() => setDirty(true)}>
                    <input type="hidden" name="id" value={application.id} />
                    <Select
                      name="status"
                      label="Application status"
                      defaultValue={application.status}
                      options={STATUS_OPTIONS}
                      error={state.fieldErrors.status?.[0]}
                    />
                    <Textarea
                      name="reviewerNotes"
                      label="Private reviewer notes"
                      defaultValue={application.reviewer_notes ?? ""}
                      error={state.fieldErrors.reviewerNotes?.[0]}
                      rows={5}
                    />
                  </div>
                )}
              </FormShell>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>WhatsApp Reply Templates</CardTitle>
              <CardDescription>
                Copy a ready-to-send response for {application.contact_whatsapp}.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {templates.map((template) => (
                <div
                  key={template.key}
                  className="rounded-md border border-border bg-surface-2 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-white">
                      {template.label}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => copyTemplate(template.key, template.text)}
                    >
                      {copiedKey === template.key ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="mt-2 text-xs text-silver">{template.text}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {canDelete && (
            <Card className="border-danger-border">
              <CardHeader>
                <CardTitle className="text-danger">Danger Zone</CardTitle>
                <CardDescription>
                  Only Super Admins can permanently delete applications.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Delete application
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete application?"
        description={`Permanently delete the application from ${application.gaming_username}?`}
        confirmLabel="Delete application"
        pending={deleting}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
