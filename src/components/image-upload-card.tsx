"use client";

import * as React from "react";
import { Upload } from "@/components/icons";
import { cn } from "@/lib/utils";

/** Max size for product images (2 MB) */
export const PRODUCT_IMAGE_MAX_SIZE_BYTES = 2 * 1024 * 1024;

/** 1:1 aspect ratio for product images */
export const PRODUCT_IMAGE_ASPECT_RATIO = { width: 1, height: 1 } as const;

function loadImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
  });
}

function isAspectRatioEqual(
  w: number,
  h: number,
  ratio: { width: number; height: number },
  tolerance = 0.02
): boolean {
  const expected = ratio.width / ratio.height;
  const actual = w / h;
  return Math.abs(actual - expected) <= tolerance;
}

export interface ImageUploadCardProps {
  /** Single file (e.g. category) or multiple (e.g. product images) */
  multiple?: boolean;
  value?: File | File[] | null;
  onChange: (files: File | File[] | null) => void;
  accept?: string;
  disabled?: boolean;
  className?: string;
  /** Optional label above the card (e.g. "Images" / "Image") */
  label?: string;
  /** Max file size in bytes (e.g. 2 MB for product images) */
  maxFileSize?: number;
  /** Required aspect ratio { width, height } (e.g. 1:1 = { width: 1, height: 1 }). Validated client-side. */
  aspectRatio?: { width: number; height: number };
}

export function ImageUploadCard({
  multiple = false,
  value,
  onChange,
  accept = "image/*",
  disabled = false,
  className,
  label,
  maxFileSize,
  aspectRatio,
}: ImageUploadCardProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [validating, setValidating] = React.useState(false);

  const handleFiles = React.useCallback(
    async (newFiles: FileList | null) => {
      setError(null);
      if (!newFiles?.length) {
        onChange(multiple ? [] : null);
        return;
      }
      let arr = Array.from(newFiles).filter((f) => f.type.startsWith("image/"));

      if (maxFileSize != null) {
        const over = arr.filter((f) => f.size > maxFileSize);
        arr = arr.filter((f) => f.size <= maxFileSize);
        if (over.length) {
          const mb = (maxFileSize / (1024 * 1024)).toFixed(0);
          setError(
            over.length === 1
              ? `Image must be ${mb} MB or less. One file was skipped.`
              : `${over.length} file(s) exceed ${mb} MB and were skipped.`
          );
        }
      }

      if (aspectRatio && arr.length > 0) {
        setValidating(true);
        const valid: File[] = [];
        const invalid: string[] = [];
        for (const file of arr) {
          try {
            const { width, height } = await loadImageDimensions(file);
            if (isAspectRatioEqual(width, height, aspectRatio)) {
              valid.push(file);
            } else {
              invalid.push(file.name);
            }
          } catch {
            invalid.push(file.name);
          }
        }
        setValidating(false);
        if (invalid.length) {
          setError(
            (prev) =>
              (prev ? prev + " " : "") +
              `Image(s) must be 1:1 ratio. Skipped: ${invalid.join(", ")}.`
          );
        }
        arr = valid;
      }

      if (multiple) {
        onChange(arr);
      } else {
        onChange(arr[0] ?? null);
      }
    },
    [multiple, onChange, maxFileSize, aspectRatio]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    void handleFiles(e.target.files);
    e.target.value = "";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;
    void handleFiles(e.dataTransfer.files);
  };

  const handleClick = () => {
    if (!disabled) inputRef.current?.click();
  };

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
          {label}
        </label>
      )}
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && handleClick()}
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed bg-muted/40 px-4 py-6 text-center transition-colors",
          isDragging && "border-primary/50 bg-muted/70",
          !isDragging && "border-muted-foreground/25 hover:border-muted-foreground/40 hover:bg-muted/60",
          disabled && "pointer-events-none cursor-not-allowed opacity-50"
        )}
      >
        <Upload className="mb-3 size-8 text-muted-foreground" aria-hidden />
        <p className="text-sm font-normal text-foreground">
          Drag & drop file(s) to upload
        </p>
        <p className="mt-0.5 text-sm text-foreground">
          or{" "}
          <span className="font-semibold underline underline-offset-2">
            browse
          </span>
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        disabled={disabled || validating}
        className="sr-only"
        aria-label={label ?? "Upload image"}
      />
      {validating && (
        <p className="text-muted-foreground text-xs">Checking image ratio…</p>
      )}
      {error && (
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
