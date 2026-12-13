import Link from "next/link";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface BaseButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  chamfer?: boolean;
  className?: string;
  children: React.ReactNode;
}

type ActionButtonProps = BaseButtonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseButtonProps> & {
    href?: undefined;
  };

type LinkButtonProps = BaseButtonProps &
  Omit<React.ComponentProps<typeof Link>, keyof BaseButtonProps> & {
    href: string;
    disabled?: boolean;
  };

export type ButtonProps = ActionButtonProps | LinkButtonProps;

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-white text-on-accent border border-white hover:bg-accent hover:shadow-[var(--shadow-glow)] active:opacity-90",
  secondary:
    "bg-surface-2 text-white border border-border-strong hover:bg-surface-3 hover:border-silver/60 hover:shadow-[var(--shadow-glow)]",
  ghost:
    "bg-transparent text-silver border border-transparent hover:bg-surface-2 hover:text-white hover:border-border",
  danger:
    "bg-danger-bg text-danger border border-danger-border hover:bg-danger/20",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3.5 py-1.5 text-xs gap-1.5",
  md: "min-h-11 px-5 py-2.5 text-sm gap-2",
  lg: "min-h-12 px-7 py-3 text-base gap-2.5",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  chamfer = false,
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(
    "inline-flex items-center justify-center font-display font-bold uppercase tracking-wider transition-[background-color,border-color,box-shadow,transform,opacity] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-45",
    chamfer ? "chamfer-sm rounded-none" : "rounded-md",
    variantStyles[variant],
    sizeStyles[size],
    className,
  );

  const content = (
    <>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <span className="inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </>
  );

  if ("href" in props && props.href !== undefined) {
    const { href, disabled, ...linkProps } = props;
    if (disabled || loading) {
      return (
        <span
          aria-disabled="true"
          className={cn(classes, "pointer-events-none opacity-45")}
        >
          {content}
        </span>
      );
    }
    return (
      <Link href={href} className={classes} {...linkProps}>
        {content}
      </Link>
    );
  }

  const { disabled, type = "button", ...buttonProps } = props as ActionButtonProps;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={classes}
      {...buttonProps}
    >
      {content}
    </button>
  );
}
