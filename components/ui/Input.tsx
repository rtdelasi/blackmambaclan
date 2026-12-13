import * as React from "react";
import { cn } from "@/lib/utils/cn";
import { FormField } from "@/components/ui/FormField";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input(
    { id, label, hint, error, required, className, ...props },
    ref,
  ) {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const describedBy = error
      ? `${inputId}-error`
      : hint
        ? `${inputId}-hint`
        : undefined;

    const control = (
      <input
        ref={ref}
        id={inputId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "min-h-11 w-full rounded-md border bg-surface-1 px-3.5 py-2.5 text-sm text-white placeholder:text-muted transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
          error
            ? "border-danger focus-visible:outline-danger"
            : "border-border hover:border-border-strong focus:border-silver",
          className,
        )}
        {...props}
      />
    );

    if (!label && !hint && !error) {
      return control;
    }

    return (
      <FormField
        id={inputId}
        label={label}
        hint={hint}
        error={error}
        required={required}
      >
        {control}
      </FormField>
    );
  },
);
