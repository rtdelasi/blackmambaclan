import * as React from "react";
import { cn } from "@/lib/utils/cn";
import { FormField } from "@/components/ui/FormField";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    { id, label, hint, error, required, className, rows = 4, ...props },
    ref,
  ) {
    const generatedId = React.useId();
    const textareaId = id ?? generatedId;
    const describedBy = error
      ? `${textareaId}-error`
      : hint
        ? `${textareaId}-hint`
        : undefined;

    const control = (
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "w-full rounded-md border bg-surface-1 px-3.5 py-2.5 text-sm text-white placeholder:text-muted transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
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
        id={textareaId}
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
