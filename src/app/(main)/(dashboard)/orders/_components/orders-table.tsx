"use client";

import * as React from "react";
import Link from "next/link";

import type { ColumnDef } from "@tanstack/react-table";
import { Eye, Ellipsis, Pencil } from "@/components/icons";
import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable as DataTableComponent } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { DataTablePagination } from "@/components/data-table/data-table-pagination";
import { DataTableToolbar } from "@/components/data-table/data-table-toolbar";
import { useCurrency } from "@/contexts/currency-context";
import { useDataTableInstance } from "@/hooks/use-data-table-instance";
import { formatCurrency } from "@/lib/utils";
import type { Order, OrderStatus } from "@/data/ecommerce/types";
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
import { OrderFormDialog } from "./order-form-dialog";

function formatTableDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function StatusCell({ order, updateStatus }: { order: Order; updateStatus: (id: string, s: OrderStatus) => void }) {
  const label = order.status.charAt(0).toUpperCase() + order.status.slice(1);
  return (
    <div className="flex items-center gap-2">
      <span className="bg-foreground size-1.5 shrink-0 rounded-full" aria-hidden />
      <Select
        value={order.status}
        onValueChange={(value: OrderStatus) => updateStatus(order.id, value)}
      >
        <SelectTrigger className="h-8 w-[130px] border-0 bg-transparent shadow-none hover:bg-muted/50">
          <SelectValue>{label}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="processing">Processing</SelectItem>
          <SelectItem value="shipped">Shipped</SelectItem>
          <SelectItem value="delivered">Delivered</SelectItem>
          <SelectItem value="cancelled">Cancelled</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

export function OrdersTable({ initialOrders }: { initialOrders: Order[] }) {
  const currency = useCurrency();
  const [orders, setOrders] = React.useState(initialOrders);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [createOrderOpen, setCreateOrderOpen] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState("");

  const filteredOrders = React.useMemo(() => {
    if (!searchValue.trim()) return orders;
    const q = searchValue.toLowerCase();
    return orders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q)
    );
  }, [orders, searchValue]);

  const updateStatus = React.useCallback(async (orderId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/ecommerce/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update");
      const updated = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      toast.success(`Order ${orderId} updated to ${status}`);
    } catch {
      toast.error("Failed to update order status");
    }
  }, []);

  const handleDelete = React.useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/ecommerce/orders/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setOrders((prev) => prev.filter((o) => o.id !== id));
      setDeleteId(null);
      toast.success("Order deleted");
    } catch {
      toast.error("Failed to delete order");
    }
  }, []);

  const handleExport = React.useCallback(() => {
    toast.info("Export not implemented");
  }, []);

  const columns: ColumnDef<Order>[] = React.useMemo(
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
        accessorKey: "id",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Title" />,
        cell: ({ row }) => {
          const o = row.original;
          return (
            <div className="flex flex-col">
              <Link href={`/orders/${o.id}`} className="font-medium text-primary hover:underline">
                Order
              </Link>
              <span className="text-muted-foreground text-xs">#{o.id}</span>
            </div>
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Created date" />,
        cell: ({ row }) => formatTableDate(row.original.createdAt),
      },
      {
        accessorKey: "status",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
        cell: ({ row }) => <StatusCell order={row.original} updateStatus={updateStatus} />,
      },
      {
        accessorKey: "customerName",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Created by" />,
        cell: ({ row }) => {
          const o = row.original;
          const initial = o.customerName.charAt(0).toUpperCase();
          return (
            <div className="flex items-center gap-2">
              <Avatar className="size-7">
                <AvatarFallback className="text-xs">{initial}</AvatarFallback>
              </Avatar>
              <span className="text-sm">{o.customerName}</span>
            </div>
          );
        },
      },
      {
        accessorKey: "updatedAt",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Last updated" />,
        cell: ({ row }) => formatTableDate(row.original.updatedAt),
      },
      {
        id: "lastUpdatedBy",
        header: "Last updated by",
        cell: ({ row }) => {
          const o = row.original;
          const initial = o.customerName.charAt(0).toUpperCase();
          return (
            <div className="flex items-center gap-2">
              <Avatar className="size-7">
                <AvatarFallback className="text-xs">{initial}</AvatarFallback>
              </Avatar>
              <span className="text-sm">{o.customerName}</span>
            </div>
          );
        },
      },
      {
        accessorKey: "shippingAddress",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Location" />,
        cell: ({ row }) => (
          <span className="text-muted-foreground max-w-[140px] truncate text-sm">
            {row.original.shippingAddress || "—"}
          </span>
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
              <DropdownMenuItem asChild>
                <Link href={`/orders/${row.original.id}`} className="flex items-center gap-2">
                  <Eye className="size-4" /> View
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/orders/${row.original.id}`} className="flex items-center gap-2">
                  <Pencil className="size-4" /> Edit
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
    [updateStatus],
  );

  const table = useDataTableInstance({
    data: filteredOrders,
    columns,
    getRowId: (row) => row.id,
  });

  return (
    <>
      <div className="flex flex-col gap-4">
        <DataTableToolbar
          table={table}
          title="Orders"
          searchPlaceholder="Search by ID, name..."
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          exportOptions={[{ label: "Export as CSV", onClick: handleExport }]}
          newButtonLabel="New"
          onNewClick={() => setCreateOrderOpen(true)}
          showArchive={false}
        />
        <div className="overflow-hidden rounded-lg border bg-card">
          <DataTableComponent table={table} columns={columns} />
        </div>
        <DataTablePagination table={table} />
      </div>

      <OrderFormDialog
        open={createOrderOpen}
        onOpenChange={setCreateOrderOpen}
        onSuccess={(order) => {
          setOrders((prev) => [
            {
              id: order.id,
              customerId: order.customerId,
              customerName: order.customerName,
              customerEmail: order.customerEmail,
              items: [],
              total: order.total,
              discount: order.discount,
              status: order.status as Order["status"],
              createdAt: order.createdAt,
              updatedAt: order.updatedAt,
              shippingAddress: order.shippingAddress,
            },
            ...prev,
          ]);
        }}
      />
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete order?</AlertDialogTitle>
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
