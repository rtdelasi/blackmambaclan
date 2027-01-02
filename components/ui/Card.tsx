import { cn } from "@/lib/utils/cn";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated" | "featured";
  angled?: boolean;
  interactive?: boolean;
}

export function Card({
  variant = "default",
  angled = false,
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "relative border text-white transition-[transform,border-color,box-shadow,background-color] duration-200",
        angled ? "chamfer-md rounded-none" : "rounded-lg",
        variant === "default" && "border-border bg-surface-2 surface-card",
        variant === "elevated" &&
          "border-border-strong bg-surface-3 surface-card",
        variant === "featured" &&
          "border-silver/45 bg-surface-2 surface-featured",
        interactive &&
          "hover:-translate-y-0.5 hover:border-silver/50 hover:shadow-[var(--shadow-glow)] group-focus-visible:-translate-y-0.5 group-focus-visible:border-silver/50 group-focus-visible:shadow-[var(--shadow-glow)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5 pb-3 sm:p-6 sm:pb-3", className)} {...props} />;
}

export function CardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "font-display text-xl font-bold uppercase tracking-wide text-white",
        className,
      )}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("mt-1 text-sm text-muted", className)} {...props} />
  );
}

export function CardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5 pt-2 sm:p-6 sm:pt-2", className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 border-t border-border px-5 py-3.5 sm:px-6",
        className,
      )}
      {...props}
    />
  );
}
