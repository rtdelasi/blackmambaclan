import { cn } from "@/lib/utils/cn";

export interface SectionHeaderProps {
  index?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  action,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn("mb-8 flex flex-col gap-3 sm:mb-10", className)}>
      <div className="flex items-center gap-3">
        {index && (
          <span className="font-mono text-xs font-semibold tracking-widest text-silver">
            {index}
          </span>
        )}
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
        {eyebrow && (
          <span className="type-mono-label text-muted">{eyebrow}</span>
        )}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h2 className="type-h2 text-white">{title}</h2>
          {description && (
            <p className="max-w-2xl text-sm text-silver sm:text-base">
              {description}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
