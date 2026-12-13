import { cn } from "@/lib/utils/cn";
import { Reveal } from "@/components/ui/Reveal";

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  surface?: "base" | "raised";
  reveal?: boolean;
  compact?: boolean;
}

export function Section({
  children,
  className,
  surface = "base",
  reveal = false,
  compact = false,
  ...props
}: SectionProps) {
  const content = reveal ? <Reveal>{children}</Reveal> : children;

  return (
    <section
      className={cn(
        compact ? "py-10 sm:py-14" : "py-[var(--section-py)]",
        surface === "raised" &&
          "border-y border-border bg-surface-1/80",
        className,
      )}
      {...props}
    >
      {content}
    </section>
  );
}
