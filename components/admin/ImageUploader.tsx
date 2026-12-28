"use client";

import * as React from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { Button, Input } from "@/components/ui";

const DEFAULT_MAX_BYTES = 2 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

interface ImageUploaderProps {
  name: string;
  label: string;
  value?: string | null;
  onRemoveChange?: (remove: boolean) => void;
  aspect?: "4/5" | "square" | "16/9" | "auto";
  maxBytes?: number;
  removeFieldName?: string;
}

export function ImageUploader({
  name,
  label,
  value = null,
  onRemoveChange,
  aspect = "4/5",
  maxBytes = DEFAULT_MAX_BYTES,
  removeFieldName = "removeAvatar",
}: ImageUploaderProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(value);
  const [error, setError] = React.useState<string | null>(null);
  const [removeExisting, setRemoveExisting] = React.useState(false);

  React.useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    setError(null);
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
      input.value = "";
      setError("Choose a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > maxBytes) {
      input.value = "";
      setError(`Image must be ${Math.round(maxBytes / (1024 * 1024))} MB or smaller.`);
      return;
    }

    try {
      const processed = aspect === "auto" ? file : await cropImage(file, aspect);
      if (processed.size > maxBytes) {
        input.value = "";
        setError(`Processed image exceeds the ${Math.round(maxBytes / (1024 * 1024))} MB limit.`);
        return;
      }
      const transfer = new DataTransfer();
      transfer.items.add(processed);
      input.files = transfer.files;
      setPreviewUrl(URL.createObjectURL(processed));
      setRemoveExisting(false);
      onRemoveChange?.(false);
    } catch {
      input.value = "";
      setError("This image could not be processed. Try another file.");
    }
  }

  function toggleRemove() {
    const next = !removeExisting;
    setRemoveExisting(next);
    onRemoveChange?.(next);
    if (next) setPreviewUrl(null);
    else setPreviewUrl(value);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-4">
        <div
          className={`relative w-28 overflow-hidden rounded-md border border-border bg-surface-2 ${
            aspect === "4/5"
              ? "aspect-[4/5]"
              : aspect === "16/9"
                ? "w-44 aspect-video"
                : "aspect-square"
          }`}
        >
          {previewUrl ? (
            // Preview is a local blob or the existing public avatar URL.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt={`${label} preview`} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-muted">
              <ImagePlus className="h-6 w-6" aria-hidden="true" />
              <span className="text-xs">No image</span>
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <Input
            ref={inputRef}
            type="file"
            name={name}
            label={label}
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="file:mr-3 file:rounded file:border-0 file:bg-surface-3 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white"
          />
          <p className="text-xs text-muted">
            JPEG, PNG or WebP, max {Math.round(maxBytes / (1024 * 1024))} MB.
            {aspect === "4/5"
              ? " Center-cropped to 4:5."
              : aspect === "16/9"
                ? " Center-cropped to 16:9."
                : aspect === "square"
                  ? " Center-cropped to 1:1."
                  : ""}
          </p>
          {value && (
            <input
              type="hidden"
              name={removeFieldName}
              value={removeExisting ? "true" : "false"}
            />
          )}
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={toggleRemove}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {removeExisting ? "Keep current image" : "Remove image"}
            </Button>
          )}
        </div>
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

async function cropImage(
  file: File,
  aspect: "4/5" | "square" | "16/9",
): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const targetRatio = aspect === "4/5" ? 4 / 5 : aspect === "16/9" ? 16 / 9 : 1;
  let sourceWidth = bitmap.width;
  let sourceHeight = bitmap.height;
  let sourceX = 0;
  let sourceY = 0;

  if (sourceWidth / sourceHeight > targetRatio) {
    sourceWidth = sourceHeight * targetRatio;
    sourceX = (bitmap.width - sourceWidth) / 2;
  } else {
    sourceHeight = sourceWidth / targetRatio;
    sourceY = (bitmap.height - sourceHeight) / 2;
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.min(1200, Math.round(sourceWidth));
  canvas.height = Math.min(1500, Math.round(canvas.width / targetRatio));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable.");
  context.drawImage(
    bitmap,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error("Crop failed."))),
      "image/jpeg",
      0.88,
    );
  });
  return new File([blob], "avatar.jpg", { type: "image/jpeg" });
}
