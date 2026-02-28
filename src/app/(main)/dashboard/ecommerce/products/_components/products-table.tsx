"use client";

import * as React from "react";

import type { ColumnDef } from "@tanstack/react-table";
import { Pencil } from "@/components/icons";
import Link from "next/link";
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
import { DataTableViewOptions } from "@/components/data-table/data-table-view-options";
import { useDataTableInstance } from "@/hooks/use-data-table-instance";
import { formatCurrency } from "@/lib/utils";
import type { Product } from "@/data/ecommerce/types";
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

export function ProductsTable({
  initialProducts,
  categories,
}: {
  initialProducts: Product[];
  categories: Category[];
}) {
  const [products, setProducts] = React.useState(initialProducts);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);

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
        accessorKey: "categoryName",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Category" />,
        cell: ({ row }) => <Badge variant="outline">{row.original.categoryName}</Badge>,
      },
      {
        accessorKey: "price",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Price" />,
        cell: ({ row }) => {
          const p = row.original;
          const hasRegular = p.compareAtPrice != null && p.compareAtPrice > 0;
          return (
            <div className="flex flex-col gap-0.5">
              {hasRegular && (
                <span className="text-muted-foreground text-xs line-through">
                  {formatCurrency(p.compareAtPrice!, { currency: "BDT", noDecimals: true })} (regular)
                </span>
              )}
              <span>
                {formatCurrency(p.price, { currency: "BDT", noDecimals: true })}
                {hasRegular && " (discount)"}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: "stock",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Stock" />,
        cell: ({ row }) => {
          const p = row.original;
          const isLow = p.stock <= p.lowStockThreshold;
          return (
            <span className={isLow ? "text-destructive font-medium" : ""}>
              {p.stock}
              {isLow && " (low)"}
            </span>
          );
        },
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
                <span className="sr-only">Menu</span>
                <Pencil className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/dashboard/ecommerce/products/${row.original.id}/edit`}>
                  Edit
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => setDeleteId(row.original.id)}
              >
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
    data: products,
    columns,
    getRowId: (row) => row.id,
  });

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-semibold text-2xl">Products</h1>
        <div className="flex gap-2">
          <DataTableViewOptions table={table} />
          <Button asChild>
            <Link href="/dashboard/ecommerce/products/new">Add Product</Link>
          </Button>
        </div>
      </div>
      <div className="overflow-hidden rounded-lg border">
        <DataTableComponent table={table} columns={columns} />
      </div>
      <DataTablePagination table={table} />

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete product?</AlertDialogTitle>
            <AlertDialogDescription>
              This cannot be undone.
            </AlertDialogDescription>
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
