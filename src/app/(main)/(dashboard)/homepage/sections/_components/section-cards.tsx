"use client";

import * as React from "react";

import type { HomepageSection } from "@/data/ecommerce/types";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Ellipsis } from "@/components/icons";
import { cn } from "@/lib/utils";

const MODE_LABELS: Record<string, string> = {
  auto: "Auto",
  manual: "Manual",
  hybrid: "Hybrid",
};

const MODE_COLORS: Record<string, string> = {
  auto: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  manual: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  hybrid: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
};

interface SectionCardsProps {
  sections: HomepageSection[];
  onManage: (sectionKey: string) => void;
  onDelete: (sectionKey: string) => void;
}

export function SectionCards({ sections, onManage, onDelete }: SectionCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {sections.map((section) => (
        <Card key={section.id} className="flex flex-col">
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle className="text-lg">{section.title}</CardTitle>
                <CardDescription className="mt-1">
                  Key: <code className="rounded bg-muted px-1 text-xs">{section.sectionKey}</code>
                </CardDescription>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Badge variant={section.isActive ? "default" : "secondary"}>
                  {section.isActive ? "Active" : "Inactive"}
                </Badge>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <Ellipsis className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onManage(section.sectionKey)}>
                      Manage
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => onDelete(section.sectionKey)}
                    >
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className={cn("text-xs", MODE_COLORS[section.mode] ?? "bg-muted")}>
                {MODE_LABELS[section.mode] ?? section.mode}
              </Badge>
              <span className="text-muted-foreground text-sm">
                {section.pinnedCount ?? 0} pinned · max {section.maxItems}
              </span>
            </div>
            {section.mode === "hybrid" && (
              <HybridProgressBar
                pinnedCount={section.pinnedCount ?? 0}
                maxItems={section.maxItems}
              />
            )}
            <Button className="mt-auto w-full" variant="outline" onClick={() => onManage(section.sectionKey)}>
              Manage
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function HybridProgressBar({ pinnedCount, maxItems }: { pinnedCount: number; maxItems: number }) {
  const pinnedPct = maxItems > 0 ? (pinnedCount / maxItems) * 100 : 0;
  const autoPct = maxItems > 0 ? ((maxItems - pinnedCount) / maxItems) * 100 : 0;
  return (
    <div className="space-y-1">
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-muted">
        {pinnedCount > 0 && (
          <div
            className="bg-green-500 dark:bg-green-600"
            style={{ width: `${Math.min(100, pinnedPct)}%` }}
          />
        )}
        {pinnedCount < maxItems && (
          <div
            className="bg-violet-500 dark:bg-violet-600"
            style={{ width: `${Math.min(100, autoPct)}%` }}
          />
        )}
      </div>
      <p className="text-muted-foreground text-xs">
        Green: pinned · Purple: auto-filled
      </p>
    </div>
  );
}
