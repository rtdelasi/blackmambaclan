import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { Button, Container, Section, Skeleton } from "@/components/ui";
import { signOut } from "@/app/login/actions";
import { requireStaff } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default function AdminPlaceholderPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageFallback />}>
      <AdminPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminPageContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await io();
  const [{ profile }, params] = await Promise.all([
    requireStaff(),
    searchParams,
  ]);

  return (
    <main className="flex flex-1 items-center">
      <Section className="w-full">
        <Container className="max-w-lg">
          <div className="rounded-lg border border-border bg-surface-1 p-6 sm:p-8">
            <p className="type-mono-label text-silver">STAFF AREA</p>
            <h1 className="type-h2 mt-2 text-white">Welcome, {profile.display_name}</h1>
            <p className="mt-3 text-sm text-silver">
              Signed in as <span className="font-semibold text-white">{profile.role.replace("_", " ")}</span>.
            </p>
            {params.error === "forbidden" && (
              <p role="alert" className="mt-4 text-sm text-danger">
                You are not authorized to access that area.
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href="/" variant="secondary" size="sm">
                Back to Public Site
              </Button>
              <form action={signOut}>
                <Button type="submit" variant="ghost" size="sm">
                  Sign out
                </Button>
              </form>
            </div>
          </div>
        </Container>
      </Section>
    </main>
  );
}

function AdminPageFallback() {
  return (
    <main className="flex flex-1 items-center">
      <Section className="w-full">
        <Container className="max-w-lg">
          <div
            role="status"
            aria-label="Loading staff area"
            aria-busy="true"
            className="rounded-lg border border-border bg-surface-1 p-6 sm:p-8"
          >
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-4 h-9 w-56" />
            <Skeleton className="mt-3 h-4 w-40" />
            <div className="mt-6 flex gap-3">
              <Skeleton className="h-9 w-36" />
              <Skeleton className="h-9 w-24" />
            </div>
          </div>
        </Container>
      </Section>
    </main>
  );
}
