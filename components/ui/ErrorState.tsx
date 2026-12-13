import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface ErrorStateProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  description = "We could not load this section right now. Please try again.",
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-danger-border bg-danger-bg px-6 py-10 text-center",
        className,
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-danger-border bg-surface-2 text-danger">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-display text-xl font-bold uppercase tracking-wide text-white">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-silver">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
