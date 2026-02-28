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
import type { Coupon } from "@/data/ecommerce/types";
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

import { CouponFormDialog } from "./coupon-form-dialog";
import type { CouponSavePayload } from "./coupon-form-dialog";

export function CouponsTable({ initialCoupons }: { initialCoupons: Coupon[] }) {
  const [coupons, setCoupons] = React.useState(initialCoupons);
  const [editing, setEditing] = React.useState<Coupon | null>(null);
  const [openAdd, setOpenAdd] = React.useState(false);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [searchValue, setSearchValue] = React.useState("");

  const filteredCoupons = React.useMemo(() => {
    if (!searchValue.trim()) return coupons;
    const q = searchValue.toLowerCase();
    return coupons.filter((c) => c.code.toLowerCase().includes(q));
  }, [coupons, searchValue]);

  const handleSave = React.useCallback(
    async (payload: CouponSavePayload) => {
      try {
        const isUpdate = Boolean(payload.id) && coupons.some((c) => c.id === payload.id);
        const url = isUpdate ? `/api/ecommerce/coupons/${payload.id}` : "/api/ecommerce/coupons";
        const method = isUpdate ? "PATCH" : "POST";
        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to save");
        const saved = (await res.json()) as Coupon;
        setCoupons((prev) => {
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
        toast.success(isUpdate ? "Coupon updated" : "Coupon added");
      } catch {
        toast.error("Failed to save coupon");
      }
    },
    [coupons],
  );

  const handleDelete = React.useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/ecommerce/coupons/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setCoupons((prev) => prev.filter((c) => c.id !== id));
      setDeleteId(null);
      toast.success("Coupon deleted");
    } catch {
      toast.error("Failed to delete coupon");
    }
  }, []);

  const columns: ColumnDef<Coupon>[] = React.useMemo(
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
        accessorKey: "code",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Code" />,
        cell: ({ row }) => (
          <Badge variant="secondary" className="font-mono">
            {row.original.code}
          </Badge>
        ),
      },
      {
        accessorKey: "type",
        header: "Type",
        cell: ({ row }) =>
          row.original.type === "percentage" ? `${row.original.value}%` : `BDT ${row.original.value}`,
      },
      {
        accessorKey: "minOrder",
        header: "Min order",
        cell: ({ row }) =>
          row.original.minOrder != null ? `BDT ${row.original.minOrder}` : "—",
      },
      {
        accessorKey: "usedCount",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Used" />,
        cell: ({ row }) => `${row.original.usedCount} / ${row.original.maxUses}`,
      },
      {
        accessorKey: "validFrom",
        header: "Valid",
        cell: ({ row }) =>
          `${row.original.validFrom} to ${row.original.validTo}`,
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
    data: filteredCoupons,
    columns,
    getRowId: (row) => row.id,
  });

  return (
    <>
      <div className="flex flex-col gap-4">
        <DataTableToolbar
          table={table}
          title="Coupons"
          searchPlaceholder="Search by code..."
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

      <CouponFormDialog
        coupon={editing}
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
            <AlertDialogTitle>Delete coupon?</AlertDialogTitle>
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
