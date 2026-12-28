"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import {
  ConfirmDialog,
  DataTable,
  FormShell,
  StatusBadge,
  type DataTableColumn,
  type DataTableFilter,
} from "@/components/admin";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Select,
  useToast,
} from "@/components/ui";
import { formatShortDate } from "@/lib/utils/format";
import { ADMIN_ROLE_VALUES } from "@/lib/validation/user";
import {
  inviteAdminUserAction,
  removeAdminUserAction,
  updateAdminUserRoleAction,
} from "./actions";

export interface AdminUserRow {
  user_id: string;
  display_name: string;
  role: (typeof ADMIN_ROLE_VALUES)[number];
  created_at: string;
}

interface UsersManagerClientProps {
  rows: AdminUserRow[];
  currentUserId: string;
}

const ROLE_OPTIONS = ADMIN_ROLE_VALUES.map((value) => ({
  value,
  label: value.replaceAll("_", " "),
}));

export function UsersManagerClient({
  rows,
  currentUserId,
}: UsersManagerClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [removeTarget, setRemoveTarget] =
    React.useState<AdminUserRow | null>(null);

  const superAdminCount = rows.filter(
    (row) => row.role === "super_admin",
  ).length;

  async function handleRoleChange(
    targetUserId: string,
    nextRole: (typeof ADMIN_ROLE_VALUES)[number],
  ) {
    setBusyId(targetUserId);
    const result = await updateAdminUserRoleAction(targetUserId, nextRole);
    setBusyId(null);
    if (!result.ok) {
      toast({
        variant: "danger",
        title: "Role update failed",
        description: result.message,
      });
      return;
    }
    toast({ variant: "success", title: result.message ?? "Role updated" });
    router.refresh();
  }

  async function handleRemoveConfirm() {
    if (!removeTarget) return;
    const target = removeTarget;
    setRemoveTarget(null);
    setBusyId(target.user_id);
    const result = await removeAdminUserAction(target.user_id);
    setBusyId(null);
    if (!result.ok) {
      toast({
        variant: "danger",
        title: "Remove failed",
        description: result.message,
      });
      return;
    }
    toast({ variant: "success", title: result.message ?? "Removed" });
    router.refresh();
  }

  const columns: DataTableColumn<AdminUserRow>[] = [
    {
      key: "display_name",
      header: "Staff Member",
      searchValue: (row) => `${row.display_name} ${row.role}`,
      sortValue: (row) => row.display_name,
      render: (row) => (
        <div>
          <p className="font-semibold text-white">
            {row.display_name}
            {row.user_id === currentUserId ? " (You)" : ""}
          </p>
          <p className="font-mono text-xs text-muted">{row.user_id}</p>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      sortValue: (row) => row.role,
      render: (row) => {
        const isLastSuper =
          row.role === "super_admin" && superAdminCount <= 1;
        return (
          <div className="flex items-center gap-2">
            <StatusBadge status={row.role} />
            <Select
              label={`Change role for ${row.display_name}`}
              value={row.role}
              disabled={busyId === row.user_id || isLastSuper}
              onChange={(event) =>
                handleRoleChange(
                  row.user_id,
                  event.target.value as (typeof ADMIN_ROLE_VALUES)[number],
                )
              }
              options={ROLE_OPTIONS}
              className="w-36 [&>label]:sr-only"
            />
          </div>
        );
      },
    },
    {
      key: "created_at",
      header: "Added",
      sortValue: (row) => row.created_at,
      render: (row) => (
        <span className="text-xs text-silver">
          {formatShortDate(row.created_at)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => {
        const isSelf = row.user_id === currentUserId;
        const isLastSuper =
          row.role === "super_admin" && superAdminCount <= 1;
        return (
          <Button
            type="button"
            variant="danger"
            size="sm"
            disabled={busyId === row.user_id || isSelf || isLastSuper}
            aria-label={`Remove ${row.display_name}`}
            title={
              isSelf
                ? "You cannot remove your own account"
                : isLastSuper
                  ? "Cannot remove the last super admin"
                  : "Remove admin access"
            }
            onClick={() => setRemoveTarget(row)}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Remove
          </Button>
        );
      },
    },
  ];

  const filters: DataTableFilter<AdminUserRow>[] = [
    {
      key: "role",
      label: "Role",
      options: [{ value: "", label: "All roles" }, ...ROLE_OPTIONS],
      value: (row) => row.role,
    },
  ];

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Invite Staff Member</CardTitle>
          <CardDescription>
            Sends a Supabase Auth invitation email and provisions their{" "}
            <code className="font-mono text-white">admin_profiles</code> row.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FormShell
            action={inviteAdminUserAction}
            submitLabel="Send invite"
            dirty={false}
          >
            {(state) => (
              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  name="email"
                  type="email"
                  label="Email address"
                  placeholder="staff@blackmamba.gg"
                  error={state.fieldErrors.email?.[0]}
                  required
                />
                <Input
                  name="displayName"
                  label="Display name"
                  placeholder="ViperOne"
                  error={state.fieldErrors.displayName?.[0]}
                  required
                />
                <Select
                  name="role"
                  label="Role"
                  defaultValue="editor"
                  options={ROLE_OPTIONS}
                  error={state.fieldErrors.role?.[0]}
                />
              </div>
            )}
          </FormShell>
        </CardContent>
      </Card>

      <DataTable
        rows={rows}
        columns={columns}
        getRowKey={(row) => row.user_id}
        filters={filters}
        searchLabel="Search staff"
        emptyTitle="No staff profiles found"
        emptyDescription="Invite an admin above."
      />

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Remove admin access?"
        description={
          removeTarget
            ? `Remove ${removeTarget.display_name}'s admin profile? They will immediately lose access to /admin.`
            : ""
        }
        confirmLabel="Remove access"
        pending={busyId === removeTarget?.user_id}
        onCancel={() => setRemoveTarget(null)}
        onConfirm={handleRemoveConfirm}
      />
    </div>
  );
}
