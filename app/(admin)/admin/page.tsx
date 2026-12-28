import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import {
  ClipboardList,
  FilePlus2,
  ImagePlus,
  UserPlus,
} from "lucide-react";
import { StatusBadge } from "@/components/admin";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  ErrorState,
  Skeleton,
  StatTile,
} from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { formatShortDate } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<AdminDashboardFallback />}>
      <AdminDashboardContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminDashboardContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await io();
  const [{ profile, supabase }, params] = await Promise.all([
    requireStaff(),
    searchParams,
  ]);

  const canReviewApps =
    profile.role === "admin" || profile.role === "super_admin";

  const [
    activeMembersRes,
    totalMembersRes,
    draftNewsRes,
    draftAchievementsRes,
    newAppsRes,
    latestAppsRes,
  ] = await Promise.all([
    supabase
      .from("members")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    supabase.from("members").select("id", { count: "exact", head: true }),
    supabase
      .from("announcements")
      .select("id", { count: "exact", head: true })
      .eq("is_published", false),
    supabase
      .from("achievements")
      .select("id", { count: "exact", head: true })
      .eq("is_published", false),
    canReviewApps
      ? supabase
          .from("applications")
          .select("id", { count: "exact", head: true })
          .eq("status", "new")
      : Promise.resolve({ count: 0, error: null }),
    canReviewApps
      ? supabase
          .from("applications")
          .select("id,gaming_username,competitive_level,status,created_at")
          .order("created_at", { ascending: false })
          .limit(5)
      : Promise.resolve({ data: [], error: null }),
  ]);

  const queryError =
    activeMembersRes.error ??
    totalMembersRes.error ??
    draftNewsRes.error ??
    draftAchievementsRes.error ??
    newAppsRes.error ??
    latestAppsRes.error;

  if (queryError) {
    console.error("Dashboard summary query failed.", {
      code: queryError.code,
      message: queryError.message,
    });
  }

  const activeMembersCount = activeMembersRes.count ?? 0;
  const totalMembersCount = totalMembersRes.count ?? 0;
  const draftCount =
    (draftNewsRes.count ?? 0) + (draftAchievementsRes.count ?? 0);
  const newAppsCount = newAppsRes.count ?? 0;
  const latestApps = latestAppsRes.data ?? [];
  const demoModeNotice =
    !queryError &&
    totalMembersCount === 0 &&
    process.env.USE_DEMO_DATA === "true";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="type-mono-label text-silver">STAFF DASHBOARD</p>
          <h1 className="type-h2 mt-1 text-white">
            Welcome, {profile.display_name}
          </h1>
          <p className="mt-1 text-sm text-silver">
            Signed in as{" "}
            <span className="font-semibold capitalize text-white">
              {profile.role.replaceAll("_", " ")}
            </span>
            .
          </p>
        </div>
      </div>

      {params.error === "forbidden" && (
        <div
          role="alert"
          className="rounded-md border border-danger-border bg-danger-bg p-4 text-sm text-danger"
        >
          You are not authorized to access that section.
        </div>
      )}

      {queryError ? (
        <ErrorState
          title="Could not load dashboard metrics"
          description="Your staff session could not read summary counts. Verify Supabase RLS policies and table grants."
        />
      ) : (
        <>
          {demoModeNotice && (
            <p
              role="status"
              className="rounded-md border border-border bg-surface-2 p-3 text-sm text-silver"
            >
              Supabase currently has 0 member rows while{" "}
              <code className="font-mono text-white">USE_DEMO_DATA=true</code>{" "}
              is active on public pages. Run{" "}
              <code className="font-mono text-white">npm run seed:demo</code>{" "}
              to populate the database for admin testing.
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatTile
              label="Active Members"
              value={activeMembersCount}
              hint={`${totalMembersCount} total on roster`}
            />
            <StatTile
              label="Drafts"
              value={draftCount}
              hint="Unpublished news & achievements"
            />
            {canReviewApps && (
              <StatTile
                label="New Applications"
                value={newAppsCount}
                hint="Awaiting initial review"
              />
            )}
          </div>
        </>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Jump directly to common content and roster tasks.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button href="/admin/members/new" size="sm">
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Add member
          </Button>
          <Button href="/admin/news/new" variant="secondary" size="sm">
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            Post announcement
          </Button>
          <Button href="/admin/media" variant="secondary" size="sm">
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            Upload media
          </Button>
          {canReviewApps && (
            <Button href="/admin/applications" variant="secondary" size="sm">
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              Review applications
            </Button>
          )}
        </CardContent>
      </Card>

      {canReviewApps && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Latest Applications</CardTitle>
              <CardDescription>
                Most recent recruitment submissions.
              </CardDescription>
            </div>
            <Button href="/admin/applications" variant="ghost" size="sm">
              View all
            </Button>
          </CardHeader>
          <CardContent>
            {latestApps.length === 0 ? (
              <EmptyState
                title="No applications yet"
                description="New recruitment applications will appear here."
              />
            ) : (
              <ul className="divide-y divide-border">
                {latestApps.map((app) => (
                  <li
                    key={app.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/admin/applications/${app.id}`}
                        className="font-semibold text-white hover:underline"
                      >
                        {app.gaming_username}
                      </Link>
                      <p className="text-xs capitalize text-muted">
                        {app.competitive_level} · {formatShortDate(app.created_at)}
                      </p>
                    </div>
                    <StatusBadge status={app.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function AdminDashboardFallback() {
  return (
    <div
      role="status"
      aria-label="Loading admin dashboard"
      aria-busy="true"
      className="space-y-8"
    >
      <div>
        <Skeleton className="h-3 w-28" />
        <Skeleton className="mt-3 h-9 w-56" />
        <Skeleton className="mt-2 h-4 w-40" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-28 w-full rounded-lg" />
        <Skeleton className="h-28 w-full rounded-lg" />
        <Skeleton className="h-28 w-full rounded-lg" />
      </div>
      <Skeleton className="h-36 w-full rounded-lg" />
    </div>
  );
}
