import { cn } from "@/lib/utils/cn";

export interface StatTileProps {
  label: string;
  value: string | number;
  hint?: string;
  featured?: boolean;
  angled?: boolean;
  className?: string;
}

export function StatTile({
  label,
  value,
  hint,
  featured = false,
  angled = true,
  className,
}: StatTileProps) {
  return (
    <div
      className={cn(
        "border bg-surface-2 p-4 sm:p-5",
        angled ? "chamfer-sm rounded-none" : "rounded-lg",
        featured
          ? "border-silver/45 surface-featured"
          : "border-border surface-card",
        className,
      )}
    >
      <p className="type-mono-label text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl font-extrabold tracking-wide text-white sm:text-4xl">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-silver">{hint}</p>}
    </div>
  );
}
