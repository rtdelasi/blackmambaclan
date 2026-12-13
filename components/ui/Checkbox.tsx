import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: React.ReactNode;
  hint?: string;
  error?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    { id, label, hint, error, className, disabled, ...props },
    ref,
  ) {
    const generatedId = React.useId();
    const checkboxId = id ?? generatedId;
    const describedBy = error
      ? `${checkboxId}-error`
      : hint
        ? `${checkboxId}-hint`
        : undefined;

    return (
      <div className={cn("space-y-1", className)}>
        <label
          htmlFor={checkboxId}
          className={cn(
            "group flex min-h-11 cursor-pointer items-start gap-3 py-1 select-none",
            disabled && "cursor-not-allowed opacity-50",
          )}
        >
          <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
            <input
              ref={ref}
              id={checkboxId}
              type="checkbox"
              disabled={disabled}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy}
              className="peer sr-only"
              {...props}
            />
            <span
              aria-hidden="true"
              className={cn(
                "flex h-5 w-5 items-center justify-center rounded-sm border bg-surface-1 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent peer-checked:border-white peer-checked:bg-white",
                error
                  ? "border-danger"
                  : "border-border-strong group-hover:border-silver",
              )}
            />
            <Check
              aria-hidden="true"
              className="pointer-events-none absolute h-3.5 w-3.5 text-on-accent opacity-0 transition-opacity peer-checked:opacity-100"
              strokeWidth={3}
            />
          </span>
          <span className="text-sm leading-snug text-silver group-hover:text-white">
            {label}
          </span>
        </label>

        {error ? (
          <p
            id={`${checkboxId}-error`}
            role="alert"
            className="pl-8 text-xs text-danger"
          >
            {error}
          </p>
        ) : (
          hint && (
            <p id={`${checkboxId}-hint`} className="pl-8 text-xs text-muted">
              {hint}
            </p>
          )
        )}
      </div>
    );
  },
);
