"use client";

import * as React from "react";
import Link from "next/link";

import type { ColumnDef } from "@tanstack/react-table";
import { Eye, Ellipsis, Pencil } from "@/components/icons";
import { toast } from "sonner";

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
import { useCurrency } from "@/contexts/currency-context";
import { useDataTableInstance } from "@/hooks/use-data-table-instance";
import { formatCurrency } from "@/lib/utils";
import type { Customer } from "@/data/ecommerce/types";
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

import { CustomerFormDialog } from "./customer-form-dialog";
import type { CustomerSavePayload } from "./customer-form-dialog";

export function CustomersTable({ customers }: { customers: Customer[] }) {
  const currency = useCurrency();
  const [rows, setRows] = React.useState(customers);
  const [editing, setEditing] = React.useState<Customer | null>(null);
  const [openAdd, setOpenAdd] = React.useState(false);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [searchValue, setSearchValue] = React.useState("");

  React.useEffect(() => {
    setRows(customers);
  }, [customers]);

  const filteredRows = React.useMemo(() => {
    if (!searchValue.trim()) return rows;
    const q = searchValue.toLowerCase();
    return rows.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone ?? "").toLowerCase().includes(q)
    );
  }, [rows, searchValue]);

  const handleSave = React.useCallback(
    async (payload: CustomerSavePayload) => {
      try {
        const isUpdate = Boolean(payload.id) && rows.some((c) => c.id === payload.id);
        const url = isUpdate ? `/api/ecommerce/customers/${payload.id}` : "/api/ecommerce/customers";
        const method = isUpdate ? "PATCH" : "POST";
        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to save");
        const saved = (await res.json()) as Customer;
        setRows((prev) => {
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
        toast.success(isUpdate ? "Customer updated" : "Customer added");
      } catch {
        toast.error("Failed to save customer");
      }
    },
    [rows],
  );

  const handleDelete = React.useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/ecommerce/customers/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setRows((prev) => prev.filter((c) => c.id !== id));
      setDeleteId(null);
      toast.success("Customer deleted");
    } catch {
      toast.error("Failed to delete customer");
    }
  }, []);

  const columns: ColumnDef<Customer>[] = React.useMemo(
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
        header: ({ column }) => <DataTableColumnHeader column={column} title="Customer" />,
        cell: ({ row }) => (
          <div>
            <div className="font-medium">{row.original.name}</div>
            <div className="text-muted-foreground text-xs">{row.original.email}</div>
          </div>
        ),
      },
      {
        accessorKey: "phone",
        header: "Phone",
      },
      {
        accessorKey: "ordersCount",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Orders" />,
      },
      {
        accessorKey: "totalSpent",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Total Spent" />,
        cell: ({ row }) =>
          formatCurrency(row.original.totalSpent, { currency, noDecimals: true }),
      },
      {
        accessorKey: "createdAt",
        header: "Joined",
        cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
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
              <DropdownMenuItem asChild>
                <Link href={`/customers/${row.original.id}`} className="flex items-center gap-2">
                  <Eye className="size-4" /> View
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setEditing(row.original)}>Edit</DropdownMenuItem>
              <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(row.original.id)}>
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [currency],
  );

  const table = useDataTableInstance({
    data: filteredRows,
    columns,
    getRowId: (row) => row.id,
  });

  return (
    <>
      <div className="flex flex-col gap-4">
        <DataTableToolbar
          table={table}
          title="Customers"
          searchPlaceholder="Search by name, email..."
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

      <CustomerFormDialog
        customer={editing}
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
            <AlertDialogTitle>Delete customer?</AlertDialogTitle>
            <AlertDialogDescription>
              This cannot be undone. If this customer has orders, deletion may fail.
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
