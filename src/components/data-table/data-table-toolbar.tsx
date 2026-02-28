"use client";
"use no memo";

import type { Table } from "@tanstack/react-table";
import {
  Ellipsis,
  File,
  Folder,
  Plus,
  Search,
  Settings2,
} from "@/components/icons";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

interface DataTableToolbarProps<TData> {
  table: Table<TData>;
  title: string;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  exportOptions?: { label: string; onClick: () => void }[];
  newButtonLabel?: string;
  onNewClick?: () => void;
  showFilter?: boolean;
  showArchive?: boolean;
  showViewOptions?: boolean;
  filterContent?: React.ReactNode;
  archiveContent?: React.ReactNode;
  moreContent?: React.ReactNode;
}

export function DataTableToolbar<TData>({
  table,
  title,
  searchPlaceholder = "Search by ID, name...",
  searchValue = "",
  onSearchChange,
  exportOptions,
  newButtonLabel = "New",
  onNewClick,
  showFilter = true,
  showArchive = false,
  showViewOptions = true,
  filterContent,
  archiveContent,
  moreContent,
}: DataTableToolbarProps<TData>) {
  const columns = table
    .getAllColumns()
    .filter((col) => typeof col.accessorFn !== "undefined" && col.getCanHide());

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <h1 className="font-semibold text-2xl tracking-tight">{title}</h1>
      <div className="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">
        {onSearchChange && (
          <div className="relative w-full min-w-[200px] max-w-sm sm:w-64">
            <Search className="text-muted-foreground absolute left-2.5 top-1/2 size-4 -translate-y-1/2" />
            <Input
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="h-9 pl-8"
            />
          </div>
        )}
        {exportOptions && exportOptions.length > 0 && (
          <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-9 gap-1.5">
                  <File className="size-4" />
                  Export
                  <span className="sr-only">Export options</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {exportOptions.map((opt) => (
                  <DropdownMenuItem key={opt.label} onClick={opt.onClick}>
                    {opt.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <div className="bg-border hidden h-4 w-px sm:block" />
          </>
        )}
        {showFilter && (
          <>
            <Button variant="outline" size="sm" className="h-9 gap-1.5">
              <Settings2 className="size-4" />
              Filter
            </Button>
            <div className="bg-border hidden h-4 w-px sm:block" />
          </>
        )}
        {showViewOptions && columns.length > 0 && (
          <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-9 gap-1.5">
                  <Settings2 className="size-4" />
                  Show / Hide
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[180px]">
                <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {columns.map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) => column.toggleVisibility(!!value)}
                  >
                    {column.id.replace(/([A-Z])/g, " $1").trim()}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <div className="bg-border hidden h-4 w-px sm:block" />
          </>
        )}
        {showArchive && (
          <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-9 gap-1.5">
                  <Folder className="size-4" />
                  Archive
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {archiveContent ?? (
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                    Archive selected
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            <div className="bg-border hidden h-4 w-px sm:block" />
          </>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="h-9 w-9">
              <Ellipsis className="size-4" />
              <span className="sr-only">More</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {moreContent ?? <DropdownMenuItem disabled>More options</DropdownMenuItem>}
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="bg-border hidden h-4 w-px sm:block" />
        {onNewClick && (
          <Button size="sm" className="h-9 gap-1.5 rounded-md" onClick={onNewClick}>
            <Plus className="size-4" />
            {newButtonLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
