"use client";

import * as React from "react";
import { Input } from "@/components/ui";

interface SlugFieldProps {
  name?: string;
  value?: string;
  sourceValue: string;
  onChange: (value: string) => void;
  checkAvailability?: (slug: string) => Promise<boolean>;
  error?: string;
}

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function SlugField({
  name = "slug",
  value = "",
  sourceValue,
  onChange,
  checkAvailability,
  error,
}: SlugFieldProps) {
  const [isEdited, setIsEdited] = React.useState(Boolean(value));
  const [checkResult, setCheckResult] = React.useState<{
    slug: string;
    status: "available" | "taken" | "failed";
  } | null>(null);

  React.useEffect(() => {
    if (!isEdited) onChange(slugify(sourceValue));
  }, [isEdited, onChange, sourceValue]);

  React.useEffect(() => {
    if (!checkAvailability || !value) return;
    let active = true;
    const timeout = window.setTimeout(() => {
      checkAvailability(value)
        .then((available) => {
          if (active) {
            setCheckResult({
              slug: value,
              status: available ? "available" : "taken",
            });
          }
        })
        .catch(() => {
          if (active) setCheckResult({ slug: value, status: "failed" });
        });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [checkAvailability, value]);

  const availability =
    checkAvailability && value
        ? checkResult?.slug === value
          ? checkResult.status
          : "checking"
        : null;
  const hint =
    availability === "checking"
      ? "Checking slug…"
      : availability === "available"
        ? "Slug is available."
        : availability === "taken"
          ? "This slug is already in use."
          : availability === "failed"
            ? "Slug availability could not be checked. Save to validate it."
          : "Use lowercase letters, numbers and hyphens.";

  return (
    <Input
      name={name}
      label="URL slug"
      value={value}
      onChange={(event) => {
        setIsEdited(true);
        onChange(slugify(event.target.value));
      }}
      error={error ?? (availability === "taken" ? "This slug is already in use." : undefined)}
      hint={error || availability === "taken" ? undefined : hint}
      required
      pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
    />
  );
}
