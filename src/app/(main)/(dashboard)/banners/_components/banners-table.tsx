"use client";

import * as React from "react";
import Image from "next/image";

import type { ColumnDef } from "@tanstack/react-table";
import { Pencil } from "@/components/icons";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTable as DataTableComponent } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { DataTablePagination } from "@/components/data-table/data-table-pagination";
import { useDataTableInstance } from "@/hooks/use-data-table-instance";
import type { Banner } from "@/data/ecommerce/types";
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

import { BannerFormDialog } from "./banner-form-dialog";
import type { BannerSavePayload } from "./banner-form-dialog";

export function BannersTable({ initialBanners }: { initialBanners: Banner[] }) {
  const [banners, setBanners] = React.useState(initialBanners);
  const [editing, setEditing] = React.useState<Banner | null>(null);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [openAdd, setOpenAdd] = React.useState(false);

  const handleSave = React.useCallback(
    async (payload: BannerSavePayload) => {
      try {
        const isUpdate = Boolean(payload.id) && banners.some((b) => b.id === payload.id);
        const url = isUpdate ? `/api/ecommerce/banners/${payload.id}` : "/api/ecommerce/banners";
        const method = isUpdate ? "PATCH" : "POST";
        const fd = new FormData();
        fd.append("title", payload.title);
        fd.append("link", payload.link ?? "");
        fd.append("sortOrder", String(payload.sortOrder));
        fd.append("isActive", String(payload.isActive));
        if (payload.imageFile) fd.append("image", payload.imageFile);

        const res = await fetch(url, {
          method,
          body: fd,
        });
        if (!res.ok) throw new Error("Failed to save");
        const saved = (await res.json()) as Banner;
        setBanners((prev) => {
          const idx = prev.findIndex((b) => b.id === saved.id);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = saved;
            return next;
          }
          return [saved, ...prev];
        });
        setEditing(null);
        setOpenAdd(false);
        toast.success(isUpdate ? "Banner updated" : "Banner added");
      } catch {
        toast.error("Failed to save banner");
      }
    },
    [banners],
  );

  const handleDelete = React.useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/ecommerce/banners/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setBanners((prev) => prev.filter((b) => b.id !== id));
      setDeleteId(null);
      toast.success("Banner deleted");
    } catch {
      toast.error("Failed to delete banner");
    }
  }, []);

  const columns: ColumnDef<Banner>[] = React.useMemo(
    () => [
      {
        accessorKey: "image",
        header: "Image",
        cell: ({ row }) => (
          <div className="relative h-12 w-24 overflow-hidden rounded border bg-muted">
            <Image
              src={row.original.image}
              alt={row.original.title}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        ),
      },
      {
        accessorKey: "title",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Title" />,
        cell: ({ row }) => <span className="font-medium">{row.original.title}</span>,
      },
      {
        accessorKey: "link",
        header: "Link",
        cell: ({ row }) => (
          <span className="text-muted-foreground max-w-[180px] truncate text-sm">
            {row.original.link || "—"}
          </span>
        ),
      },
      {
        accessorKey: "sortOrder",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Order" />,
        cell: ({ row }) => row.original.sortOrder,
      },
      {
        accessorKey: "isActive",
        header: "Status",
        cell: ({ row }) =>
          row.original.isActive ? (
            <Badge variant="default">Active</Badge>
          ) : (
            <Badge variant="secondary">Inactive</Badge>
          ),
      },
      {
        id: "actions",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Pencil className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setEditing(row.original)}>Edit</DropdownMenuItem>
              <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(row.original.id)}>
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [],
  );

  const table = useDataTableInstance({
    data: banners,
    columns,
    getRowId: (row) => row.id,
  });

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-semibold text-2xl">Banners</h1>
        <Button onClick={() => setOpenAdd(true)}>Add Banner</Button>
      </div>
      <div className="overflow-hidden rounded-lg border">
        <DataTableComponent table={table} columns={columns} />
      </div>
      <DataTablePagination table={table} />

      <BannerFormDialog
        banner={editing}
        open={!!editing || openAdd}
        onOpenChange={(open) => {
          if (!open) {
            setEditing(null);
            setOpenAdd(false);
          }
        }}
        onSave={handleSave}
      />

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete banner?</AlertDialogTitle>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => deleteId && handleDelete(deleteId)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
