"use client";

import * as React from "react";
import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui";

export interface AdminFormState {
  status: "idle" | "success" | "error";
  fieldErrors: Record<string, string[]>;
  message?: string;
}

export const initialAdminFormState: AdminFormState = {
  status: "idle",
  fieldErrors: {},
};

type FormAction = (
  state: AdminFormState,
  formData: FormData,
) => Promise<AdminFormState>;

interface FormShellProps {
  action: FormAction;
  children:
    | React.ReactNode
    | ((state: AdminFormState) => React.ReactNode);
  submitLabel?: string;
  cancelHref?: string;
  dirty?: boolean;
}

export function FormShell({
  action,
  children,
  submitLabel = "Save changes",
  cancelHref,
  dirty = true,
}: FormShellProps) {
  const [state, formAction, pending] = useActionState(
    action,
    initialAdminFormState,
  );

  React.useEffect(() => {
    if (!dirty || state.status === "success") return;
    const warnBeforeLeave = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warnBeforeLeave);
    return () => window.removeEventListener("beforeunload", warnBeforeLeave);
  }, [dirty, state.status]);

  React.useEffect(() => {
    if (state.status !== "error") return;
    const firstInvalidField = Object.keys(state.fieldErrors)[0];
    if (!firstInvalidField) return;
    document
      .querySelector<HTMLElement>(
        `[name="${CSS.escape(firstInvalidField)}"]`,
      )
      ?.focus();
  }, [state]);

  return (
    <form action={formAction} className="space-y-6">
      {state.message && (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className={
            state.status === "error"
              ? "rounded-md border border-danger-border bg-danger-bg p-3 text-sm text-danger"
              : "rounded-md border border-success-border bg-success-bg p-3 text-sm text-success"
          }
        >
          {state.message}
        </p>
      )}
      {Object.keys(state.fieldErrors).length > 0 && (
        <div
          role="alert"
          className="rounded-md border border-danger-border bg-danger-bg p-3 text-sm text-danger"
        >
          <p className="font-semibold">Please correct the highlighted fields.</p>
          <ul className="mt-2 list-inside list-disc">
            {Object.entries(state.fieldErrors).map(([field, messages]) => (
              <li key={field}>
                <a
                  href={`#${field}`}
                  onClick={(event) => {
                    event.preventDefault();
                    document
                      .querySelector<HTMLElement>(
                        `[name="${CSS.escape(field)}"]`,
                      )
                      ?.focus();
                  }}
                  className="underline underline-offset-2"
                >
                  {messages[0]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {typeof children === "function" ? children(state) : children}
      <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
        {cancelHref && (
          <Link
            href={cancelHref}
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-border px-5 text-sm font-semibold text-silver hover:border-silver hover:text-white"
          >
            Cancel
          </Link>
        )}
        <Button type="submit" loading={pending}>
          {pending ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
