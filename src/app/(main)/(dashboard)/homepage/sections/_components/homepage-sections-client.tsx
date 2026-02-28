"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { HomepageSection } from "@/data/ecommerce/types";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { SectionCards } from "./section-cards";
import { SectionEditorModal } from "./section-editor-modal";
import { SectionFormDialog, type SectionCreatePayload } from "./section-form-dialog";

async function fetchSections(): Promise<HomepageSection[]> {
  const res = await fetch("/api/admin/homepage-sections", { credentials: "include" });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const msg = (body as { error?: string }).error ?? "Failed to fetch sections";
    throw new Error(`${res.status}: ${msg}`);
  }
  return res.json();
}

export function HomepageSectionsClient() {
  const queryClient = useQueryClient();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const { data: sections, isLoading, error } = useQuery({
    queryKey: ["admin", "homepage-sections"],
    queryFn: fetchSections,
    enabled: mounted,
  });
  const [editingKey, setEditingKey] = React.useState<string | null>(null);
  const [openCreate, setOpenCreate] = React.useState(false);
  const [deleteKey, setDeleteKey] = React.useState<string | null>(null);

  const handleCreate = React.useCallback(
    async (payload: SectionCreatePayload) => {
      try {
        const res = await fetch("/api/admin/homepage-sections", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error((data as { error?: string }).error ?? "Failed to create");
        await queryClient.invalidateQueries({ queryKey: ["admin", "homepage-sections"] });
        toast.success("Section created");
        setOpenCreate(false);
        setEditingKey(payload.sectionKey);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed to create section");
      }
    },
    [queryClient],
  );

  const handleDelete = React.useCallback(
    async (sectionKey: string) => {
      try {
        const res = await fetch(`/api/admin/homepage-sections/${sectionKey}`, {
          method: "DELETE",
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to delete");
        await queryClient.invalidateQueries({ queryKey: ["admin", "homepage-sections"] });
        setDeleteKey(null);
        if (editingKey === sectionKey) setEditingKey(null);
        toast.success("Section deleted");
      } catch {
        toast.error("Failed to delete section");
      }
    },
    [queryClient, editingKey],
  );

  if (!mounted || isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-40 animate-pulse rounded-lg border bg-muted/50" />
        ))}
      </div>
    );
  }
  if (error || !sections) {
    const is401 = error instanceof Error && error.message.startsWith("401:");
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-destructive">
        <p className="font-medium">
          {is401 ? "You need to log in to manage homepage sections." : "Failed to load sections. Please try again."}
        </p>
        {is401 && (
          <Button asChild variant="outline" size="sm" className="mt-3">
            <Link href="/auth/v1/login">Log in</Link>
          </Button>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Homepage Sections</h1>
          <Button onClick={() => setOpenCreate(true)}>Add section</Button>
        </div>
        <p className="text-muted-foreground text-sm">
          Manage how products appear in New Arrivals, Best Selling, and Featured sections on your storefront.
        </p>
      </div>
      <SectionCards
        sections={sections}
        onManage={(key) => setEditingKey(key)}
        onDelete={(key) => setDeleteKey(key)}
      />
      <SectionFormDialog open={openCreate} onOpenChange={setOpenCreate} onSave={handleCreate} />
      <SectionEditorModal
        sectionKey={editingKey}
        open={!!editingKey}
        onOpenChange={(open) => !open && setEditingKey(null)}
      />
      <AlertDialog open={!!deleteKey} onOpenChange={(o) => !o && setDeleteKey(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete section?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the section and all its pinned products. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteKey && handleDelete(deleteKey)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
