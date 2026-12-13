import { cn } from "@/lib/utils/cn";

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  active?: boolean;
}

export function Tag({
  active = false,
  className,
  children,
  ...props
}: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 font-mono text-xs tracking-wide transition-colors",
        active
          ? "border-white bg-white text-on-accent"
          : "border-border bg-surface-2 text-silver",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
