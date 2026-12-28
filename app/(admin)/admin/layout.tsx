import { Suspense } from "react";
import { io } from "next/cache";
import { AdminShell } from "@/components/admin";
import { Skeleton } from "@/components/ui";
import { requireStaff } from "@/lib/auth";

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={<AdminLayoutFallback />}>
      <ProtectedAdminLayout>{children}</ProtectedAdminLayout>
    </Suspense>
  );
}

async function ProtectedAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await io();
  const { profile } = await requireStaff();
  return <AdminShell profile={profile}>{children}</AdminShell>;
}

function AdminLayoutFallback() {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 border-r border-border p-5 md:block">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="mt-10 h-11 w-full" />
        <Skeleton className="mt-2 h-11 w-full" />
      </aside>
      <main className="flex-1 p-6">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="mt-10 h-48 w-full rounded-lg" />
      </main>
    </div>
  );
}
