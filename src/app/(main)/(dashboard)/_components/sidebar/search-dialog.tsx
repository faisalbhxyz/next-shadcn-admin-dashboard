"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Search } from "@/components/icons";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { sidebarItems } from "@/navigation/sidebar/sidebar-items";
import type { NavMainItem } from "@/navigation/sidebar/sidebar-items";

type SearchItem = NavMainItem & { groupLabel?: string };

function flattenSidebarItems(): SearchItem[] {
  const flat: SearchItem[] = [];
  for (const group of sidebarItems) {
    for (const item of group.items) {
      flat.push({ ...item, groupLabel: group.label });
    }
  }
  return flat;
}

const allSearchItems = flattenSidebarItems();

function filterItems(query: string): SearchItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return allSearchItems.filter((item) =>
    item.title.toLowerCase().includes(q)
  );
}

export function SearchDialog() {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const router = useRouter();

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  React.useEffect(() => {
    if (!open) setSearch("");
  }, [open]);

  const handleSelect = (item: SearchItem) => {
    setOpen(false);
    router.push(item.url);
  };

  const filtered = filterItems(search);
  const hasQuery = search.trim().length > 0;

  const trigger = (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="flex h-8 w-full items-center gap-2 rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Search className="size-4 shrink-0" />
      <span className="flex-1 text-left">Search</span>
      <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-0.5 rounded border-0 bg-transparent px-0 font-medium text-muted-foreground">
        <span className="text-xs">⌘</span>K
      </kbd>
    </button>
  );

  return (
    <>
      {trigger}
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        searchValue={search}
        onSearchValueChange={setSearch}
      >
        <CommandInput placeholder="Search dashboards, users, and more…" />
        <CommandList>
          {!hasQuery && (
            <div className="py-8 text-center text-sm text-muted-foreground">
              Type to search… e.g. orders, products, customers, categories,
              coupons
            </div>
          )}
          {hasQuery && filtered.length === 0 && (
            <CommandEmpty>No results found.</CommandEmpty>
          )}
          {hasQuery && filtered.length > 0 && (
            <CommandGroup heading="Dashboard">
              {filtered.map((item) => (
                <CommandItem
                  key={item.url}
                  value={item.title}
                  className="!py-2"
                  onSelect={() => handleSelect(item)}
                >
                  {item.icon && <item.icon className="size-4 shrink-0" />}
                  <span>{item.title}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
