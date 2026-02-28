"use client";

import * as React from "react";

import { Pencil } from "@/components/icons";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCurrency } from "@/contexts/currency-context";
import { formatCurrency } from "@/lib/utils";
import type { ShippingZone } from "@/data/ecommerce/types";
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

import { ShippingZoneFormDialog } from "./shipping-zone-form-dialog";
import type { ShippingZoneSavePayload } from "./shipping-zone-form-dialog";

export function ShippingTable({ zones: initialZones }: { zones: ShippingZone[] }) {
  const currency = useCurrency();
  const [zones, setZones] = React.useState(initialZones);
  const [editing, setEditing] = React.useState<ShippingZone | null>(null);
  const [openAdd, setOpenAdd] = React.useState(false);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);

  const handleSave = React.useCallback(
    async (payload: ShippingZoneSavePayload) => {
      try {
        const isUpdate = Boolean(payload.id) && zones.some((z) => z.id === payload.id);
        const url = isUpdate
          ? `/api/ecommerce/shipping-zones/${payload.id}`
          : "/api/ecommerce/shipping-zones";
        const method = isUpdate ? "PATCH" : "POST";
        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to save");
        const saved = (await res.json()) as ShippingZone;
        setZones((prev) => {
          const idx = prev.findIndex((z) => z.id === saved.id);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = saved;
            return next;
          }
          return [saved, ...prev];
        });
        setEditing(null);
        setOpenAdd(false);
        toast.success(isUpdate ? "Shipping zone updated" : "Shipping zone added");
      } catch {
        toast.error("Failed to save shipping zone");
      }
    },
    [zones],
  );

  const handleDelete = React.useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/ecommerce/shipping-zones/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setZones((prev) => prev.filter((z) => z.id !== id));
      setDeleteId(null);
      toast.success("Shipping zone deleted");
    } catch {
      toast.error("Failed to delete shipping zone");
    }
  }, []);

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-semibold text-2xl">Shipping zones & delivery charges</h1>
        <Button onClick={() => setOpenAdd(true)}>Add Zone</Button>
      </div>

      <div className="space-y-4">
        {zones.map((zone) => (
          <Card key={zone.id}>
            <CardHeader className="flex flex-row items-start justify-between gap-2">
              <CardTitle className="flex-1">{zone.name}</CardTitle>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <span className="sr-only">Menu</span>
                    <Pencil className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setEditing(zone)}>Edit</DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(zone.id)}>
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-muted-foreground text-sm">
                <span className="font-medium">Regions:</span> {zone.regions.join(", ")}
              </p>
              <p className="text-sm">
                <span className="text-muted-foreground">Delivery charge:</span>{" "}
                {formatCurrency(zone.price, { currency, noDecimals: true })}
              </p>
              {zone.freeAbove != null && (
                <p className="text-sm">
                  <span className="text-muted-foreground">Free shipping above:</span>{" "}
                  {formatCurrency(zone.freeAbove, { currency, noDecimals: true })}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <ShippingZoneFormDialog
        zone={editing}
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
            <AlertDialogTitle>Delete shipping zone?</AlertDialogTitle>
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
