"use client";

import * as React from "react";

import type { ColumnDef } from "@tanstack/react-table";
import { Ellipsis } from "@/components/icons";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTable as DataTableComponent } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { DataTablePagination } from "@/components/data-table/data-table-pagination";
import { DataTableToolbar } from "@/components/data-table/data-table-toolbar";
import { useDataTableInstance } from "@/hooks/use-data-table-instance";
import type { Category } from "@/data/ecommerce/types";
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

import { CategoryFormDialog } from "./category-form-dialog";
import type { CategorySavePayload } from "./category-form-dialog";

export function CategoriesTable({ initialCategories }: { initialCategories: Category[] }) {
  const [categories, setCategories] = React.useState(initialCategories);
  const [editing, setEditing] = React.useState<Category | null>(null);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [openAdd, setOpenAdd] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState("");

  const filteredCategories = React.useMemo(() => {
    if (!searchValue.trim()) return categories;
    const q = searchValue.toLowerCase();
    return categories.filter(
      (c) => c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q)
    );
  }, [categories, searchValue]);

  const handleSave = React.useCallback(
    async (payload: CategorySavePayload) => {
      try {
        const isUpdate = Boolean(payload.id) && categories.some((c) => c.id === payload.id);
        const url = isUpdate ? `/api/ecommerce/categories/${payload.id}` : "/api/ecommerce/categories";
        const method = isUpdate ? "PATCH" : "POST";
        const fd = new FormData();
        fd.append("name", payload.name);
        fd.append("slug", payload.slug);
        fd.append("description", payload.description ?? "");
        fd.append("isActive", String(payload.isActive));
        if (payload.parentId) fd.append("parentId", payload.parentId);
        if (payload.imageFile) fd.append("image", payload.imageFile);

        const res = await fetch(url, {
          method,
          body: fd,
        });
        if (!res.ok) throw new Error("Failed to save");
        const saved = (await res.json()) as Category;
        setCategories((prev) => {
          const idx = prev.findIndex((c) => c.id === saved.id);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = saved;
            return next;
          }
          return [saved, ...prev];
        });
        setEditing(null);
        setOpenAdd(false);
        toast.success(isUpdate ? "Category updated" : "Category added");
      } catch {
        toast.error("Failed to save category");
      }
    },
    [categories],
  );

  const handleDelete = React.useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/ecommerce/categories/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setDeleteId(null);
      toast.success("Category deleted");
    } catch {
      toast.error("Failed to delete category");
    }
  }, []);

  const columns: ColumnDef<Category>[] = React.useMemo(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
            className="translate-y-[2px]"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
            className="translate-y-[2px]"
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: "name",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
        cell: ({ row }) => (
          <div>
            <div className="font-medium">{row.original.name}</div>
            <div className="text-muted-foreground text-xs">{row.original.slug}</div>
          </div>
        ),
      },
      {
        accessorKey: "description",
        header: "Description",
        cell: ({ row }) => (
          <span className="text-muted-foreground text-sm">{row.original.description || "—"}</span>
        ),
      },
      {
        accessorKey: "productCount",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Products" />,
        cell: ({ row }) => row.original.productCount,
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
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Ellipsis className="size-4" />
                <span className="sr-only">Open menu</span>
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
    data: filteredCategories,
    columns,
    getRowId: (row) => row.id,
  });

  return (
    <>
      <div className="flex flex-col gap-4">
        <DataTableToolbar
          table={table}
          title="Categories"
          searchPlaceholder="Search by name..."
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          newButtonLabel="New"
          onNewClick={() => setOpenAdd(true)}
        />
        <div className="overflow-hidden rounded-lg border bg-card">
          <DataTableComponent table={table} columns={columns} />
        </div>
        <DataTablePagination table={table} />
      </div>

      <CategoryFormDialog
        category={editing}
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
            <AlertDialogTitle>Delete category?</AlertDialogTitle>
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
