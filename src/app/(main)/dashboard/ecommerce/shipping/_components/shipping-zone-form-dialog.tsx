"use client";

import * as React from "react";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { ShippingZone } from "@/data/ecommerce/types";

const schema = z.object({
  name: z.string().min(1, "Required"),
  regions: z.string().min(1, "Required"),
  price: z.coerce.number().nonnegative(),
  freeAbove: z.preprocess(
    (v) => (v == null || v === "" ? undefined : Number(v)),
    z.number().nonnegative().optional(),
  ),
});

type FormValues = z.infer<typeof schema>;

export interface ShippingZoneSavePayload {
  id?: string;
  name: string;
  regions: string[];
  price: number;
  freeAbove?: number;
}

interface ShippingZoneFormDialogProps {
  zone: ShippingZone | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (payload: ShippingZoneSavePayload) => void;
}

export function ShippingZoneFormDialog({
  zone,
  open,
  onOpenChange,
  onSave,
}: ShippingZoneFormDialogProps) {
  const isEdit = !!zone?.id;
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: zone?.name ?? "",
      regions: zone?.regions?.join(", ") ?? "",
      price: zone?.price ?? 0,
      freeAbove: zone?.freeAbove ?? undefined,
    },
  });

  React.useEffect(() => {
    if (!open) return;
    form.reset({
      name: zone?.name ?? "",
      regions: zone?.regions?.join(", ") ?? "",
      price: zone?.price ?? 0,
      freeAbove: zone?.freeAbove ?? undefined,
    });
  }, [open, zone, form]);

  const onSubmit = (values: FormValues) => {
    const regions = values.regions
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean);
    onSave({
      id: zone?.id,
      name: values.name,
      regions,
      price: values.price,
      freeAbove: values.freeAbove,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Shipping Zone" : "Add Shipping Zone"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="regions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Regions (comma-separated)</FormLabel>
                  <FormControl>
                    <Input placeholder="Dhaka, Chattogram, Sylhet" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Delivery charge</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="freeAbove"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Free above (optional)</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">{isEdit ? "Update" : "Add"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

