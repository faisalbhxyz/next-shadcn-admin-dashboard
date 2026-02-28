"use client";

import * as React from "react";

import type { ColumnDef } from "@tanstack/react-table";
import { AlertTriangle, Pencil } from "@/components/icons";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { DataTable as DataTableComponent } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { DataTablePagination } from "@/components/data-table/data-table-pagination";
import { DataTableViewOptions } from "@/components/data-table/data-table-view-options";
import { useDataTableInstance } from "@/hooks/use-data-table-instance";
import type { Category, Product } from "@/data/ecommerce/types";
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

import { ProductFormDialog } from "../../products/_components/product-form-dialog";
import type { ProductSavePayload } from "../../products/_components/product-form-dialog";

export function InventoryTable({
  products: initialProducts,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const [products, setProducts] = React.useState(initialProducts);
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(null);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [openAdd, setOpenAdd] = React.useState(false);

  const updateStock = React.useCallback(async (id: string, stock: number, silent?: boolean) => {
    try {
      const res = await fetch(`/api/ecommerce/inventory/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock }),
      });
      if (!res.ok) throw new Error("Failed to update");
      const updated = await res.json();
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, stock: updated.stock, updatedAt: updated.updatedAt } : p)),
      );
      if (!silent) toast.success("Stock updated");
    } catch {
      if (!silent) toast.error("Failed to update stock");
    }
  }, []);

  const handleSave = React.useCallback(
    async (payload: ProductSavePayload) => {
      try {
        const isUpdate = Boolean(payload.id) && products.some((p) => p.id === payload.id);
        const url = isUpdate ? `/api/ecommerce/products/${payload.id}` : "/api/ecommerce/products";
        const method = isUpdate ? "PATCH" : "POST";
        const fd = new FormData();
        fd.append("name", payload.name);
        fd.append("description", payload.description ?? "");
        fd.append("price", String(payload.price));
        if (payload.compareAtPrice != null) fd.append("compareAtPrice", String(payload.compareAtPrice));
        fd.append("categoryId", payload.categoryId);
        fd.append("stock", String(payload.stock));
        fd.append("lowStockThreshold", String(payload.lowStockThreshold));
        fd.append("sku", payload.sku ?? "");
        fd.append("isActive", String(payload.isActive));
        for (const f of payload.imageFiles ?? []) {
          fd.append("images", f);
        }

        const res = await fetch(url, { method, body: fd });
        if (!res.ok) throw new Error("Failed to save");
        const saved = (await res.json()) as Product;
        setProducts((prev) => {
          const idx = prev.findIndex((p) => p.id === saved.id);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = saved;
            return next;
          }
          return [saved, ...prev];
        });
        setEditingProduct(null);
        setOpenAdd(false);
        toast.success(isUpdate ? "Product updated" : "Product added");
      } catch {
        toast.error("Failed to save product");
      }
    },
    [products],
  );

  const handleDelete = React.useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/ecommerce/products/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setDeleteId(null);
      toast.success("Product deleted");
    } catch {
      toast.error("Failed to delete product");
    }
  }, []);

  const columns: ColumnDef<Product>[] = React.useMemo(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Product" />,
        cell: ({ row }) => (
          <div>
            <div className="font-medium">{row.original.name}</div>
            <div className="text-muted-foreground text-xs">{row.original.sku}</div>
          </div>
        ),
      },
      {
        accessorKey: "stock",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Stock" />,
        cell: ({ row }) => {
          const p = row.original;
          const isLow = p.stock <= p.lowStockThreshold;
          return (
            <div className="flex items-center gap-2">
              {isLow && <AlertTriangle className="size-4 text-destructive" />}
              <Input
                type="number"
                className="w-20 h-8"
                value={p.stock}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (!Number.isNaN(v) && v >= 0) updateStock(p.id, v, true);
                }}
                onBlur={(e) => {
                  const v = Number(e.target.value);
                  if (!Number.isNaN(v) && v >= 0 && v !== p.stock) updateStock(p.id, v);
                }}
              />
            </div>
          );
        },
      },
      {
        accessorKey: "lowStockThreshold",
        header: "Low stock at",
        cell: ({ row }) => row.original.lowStockThreshold,
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const p = row.original;
          const isLow = p.stock <= p.lowStockThreshold;
          return isLow ? (
            <span className="text-destructive text-sm font-medium">Low stock</span>
          ) : (
            <span className="text-muted-foreground text-sm">OK</span>
          );
        },
      },
      {
        id: "actions",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <span className="sr-only">Menu</span>
                <Pencil className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setEditingProduct(row.original)}>Edit</DropdownMenuItem>
              <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(row.original.id)}>
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [updateStock],
  );

  const table = useDataTableInstance({
    data: products,
    columns,
    getRowId: (row) => row.id,
  });

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-semibold text-2xl">Inventory & Stock</h1>
        <div className="flex gap-2">
          <DataTableViewOptions table={table} />
          <Button onClick={() => setOpenAdd(true)}>Add Product</Button>
        </div>
      </div>
      <div className="overflow-hidden rounded-lg border">
        <DataTableComponent table={table} columns={columns} />
      </div>
      <DataTablePagination table={table} />

      <ProductFormDialog
        product={editingProduct}
        categories={categories}
        open={!!editingProduct || openAdd}
        onOpenChange={(open) => {
          if (!open) {
            setEditingProduct(null);
            setOpenAdd(false);
          }
        }}
        onSave={handleSave}
      />

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete product?</AlertDialogTitle>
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
