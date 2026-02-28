"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface CalendarProps
  extends Omit<React.ComponentProps<"input">, "type" | "value" | "onChange" | "onSelect"> {
  mode?: "single";
  selected?: Date;
  onSelect?: (date: Date | undefined) => void;
  showOutsideDays?: boolean;
}

export function Calendar({ selected, onSelect, className, ...props }: CalendarProps) {
  const value = selected ? selected.toISOString().slice(0, 10) : "";

  return (
    <input
      type="date"
      value={value}
      onChange={(e) => {
        const v = e.target.value;
        onSelect?.(v ? new Date(`${v}T00:00:00`) : undefined);
      }}
      className={cn(
        "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex h-9 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className,
      )}
      {...props}
    />
  );
}
