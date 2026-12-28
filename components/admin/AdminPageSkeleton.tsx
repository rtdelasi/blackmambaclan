import { Skeleton } from "@/components/ui";

export function AdminPageSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading admin section"
      aria-busy="true"
      className="space-y-6"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-2 h-8 w-48" />
        </div>
        <Skeleton className="h-9 w-32" />
      </div>
      <Skeleton className="h-12 w-full rounded-md" />
      <Skeleton className="h-64 w-full rounded-lg" />
    </div>
  );
}
