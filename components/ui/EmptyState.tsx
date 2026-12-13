import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "surface-card flex flex-col items-center justify-center rounded-lg border border-dashed border-border-strong bg-surface-1/80 px-6 py-12 text-center",
        className,
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface-2 text-silver">
        {icon ?? <Inbox className="h-5 w-5" aria-hidden="true" />}
      </div>
      <h3 className="mt-4 font-display text-xl font-bold uppercase tracking-wide text-white">
        {title}
      </h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-silver">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
