"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils/cn";

export interface AvatarProps {
  src?: string | null;
  alt: string;
  name: string;
  shape?: "circle" | "portrait";
  size?: "sm" | "md" | "lg" | "full";
  featured?: boolean;
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "BM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const circleSizes: Record<"sm" | "md" | "lg" | "full", string> = {
  sm: "h-10 w-10 text-xs",
  md: "h-14 w-14 text-sm",
  lg: "h-20 w-20 text-lg",
  full: "w-full aspect-square text-2xl",
};

const portraitSizes: Record<"sm" | "md" | "lg" | "full", string> = {
  sm: "w-16 aspect-[4/5] text-sm",
  md: "w-28 aspect-[4/5] text-lg",
  lg: "w-44 aspect-[4/5] text-2xl",
  full: "w-full aspect-[4/5] text-3xl",
};

export function Avatar({
  src,
  alt,
  name,
  shape = "circle",
  size = "md",
  featured = false,
  className,
}: AvatarProps) {
  const [failed, setFailed] = React.useState(false);
  const showImage = Boolean(src) && !failed;
  const initials = getInitials(name);

  return (
    <div
      className={cn(
        "relative overflow-hidden border bg-surface-3 p-0.5 transition-[border-color,box-shadow] duration-200",
        shape === "circle" ? "rounded-full" : "rounded-md",
        shape === "circle" ? circleSizes[size] : portraitSizes[size],
        featured
          ? "border-silver/60 surface-featured"
          : "border-border-strong",
        className,
      )}
    >
      <div
        className={cn(
          "relative flex h-full w-full items-center justify-center overflow-hidden border border-border bg-surface-1",
          shape === "circle" ? "rounded-full" : "rounded-sm",
        )}
      >
        {showImage && src ? (
          <Image
            src={src}
            alt={alt}
            fill
            sizes={
              size === "full"
                ? "(max-width: 640px) 100vw, 320px"
                : "(max-width: 640px) 96px, 180px"
            }
            onError={() => setFailed(true)}
            className="object-cover"
          />
        ) : (
          <span
            aria-label={alt}
            className="font-display font-bold tracking-widest text-silver select-none"
          >
            {initials}
          </span>
        )}
      </div>
    </div>
  );
}
