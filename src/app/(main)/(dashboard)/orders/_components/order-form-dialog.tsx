"use client";

import * as React from "react";

import { useForm, useFieldArray } from "react-hook-form";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Product } from "@/data/ecommerce/types";
import { useCurrency } from "@/contexts/currency-context";
import { formatCurrency } from "@/lib/utils";
import { Plus, Trash2 } from "@/components/icons";
import { toast } from "sonner";

const itemSchema = z.object({
  productId: z.string().min(1, "Select a product"),
  quantity: z.coerce.number().int().min(1, "Min 1"),
});

const schema = z.object({
  customerName: z.string().min(1, "Required"),
  customerEmail: z.string().min(1, "Required").email("Invalid email"),
  customerPhone: z.string(),
  shippingAddress: z.string().min(1, "Shipping address required"),
  couponCode: z.string().optional(),
  items: z.array(itemSchema).min(1, "Add at least one item"),
});

type FormValues = z.infer<typeof schema>;

export type CreateOrderPayload = {
  customer: { name: string; email: string; phone: string };
  items: { productId: string; name: string; quantity: number; price: number; image?: string }[];
  shippingAddress: string;
  couponCode?: string;
};

interface OrderFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (order: {
    id: string;
    orderNumber: string;
    customerId: string;
    customerName: string;
    customerEmail: string;
    total: number;
    discount?: number;
    status: string;
    createdAt: string;
    updatedAt: string;
    shippingAddress: string;
  }) => void;
}

export function OrderFormDialog({ open, onOpenChange, onSuccess }: OrderFormDialogProps) {
  const currency = useCurrency();
  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [fetchError, setFetchError] = React.useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      shippingAddress: "",
      couponCode: "",
      items: [{ productId: "", quantity: 1 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  React.useEffect(() => {
    if (!open) return;
    setFetchError(null);
    fetch("/api/ecommerce/products?activeOnly=true")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load products");
        return res.json();
      })
      .then((data: Product[]) => setProducts(data))
      .catch(() => setFetchError("Could not load products"));
  }, [open]);

  React.useEffect(() => {
    if (open) {
      form.reset({
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        shippingAddress: "",
        couponCode: "",
        items: [{ productId: "", quantity: 1 }],
      });
    }
  }, [open, form]);

  const watchItems = form.watch("items");
  const subtotal = React.useMemo(() => {
    return watchItems.reduce((sum, item, i) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return sum;
      return sum + product.price * (item.quantity || 0);
    }, 0);
  }, [watchItems, products]);

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    try {
      const payload: CreateOrderPayload = {
        customer: {
          name: values.customerName.trim(),
          email: values.customerEmail.trim().toLowerCase(),
          phone: values.customerPhone.trim() || "",
        },
        items: values.items
          .filter((row) => row.productId)
          .map((row) => {
            const product = products.find((p) => p.id === row.productId)!;
            return {
              productId: product.id,
              name: product.name,
              quantity: row.quantity,
              price: product.price,
              image: product.images?.[0],
            };
          }),
        shippingAddress: values.shippingAddress.trim(),
        couponCode: values.couponCode?.trim() || undefined,
      };

      if (payload.items.length === 0) {
        form.setError("items", { message: "Add at least one item" });
        setLoading(false);
        return;
      }

      const res = await fetch("/api/ecommerce/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error ?? "Failed to create order");
        setLoading(false);
        return;
      }
      onSuccess(data);
      onOpenChange(false);
      toast.success("Order created");
    } catch {
      toast.error("Failed to create order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create Order</DialogTitle>
        </DialogHeader>
        {fetchError && (
          <p className="text-destructive text-sm">{fetchError}</p>
        )}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="customerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Customer name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="customerEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} placeholder="email@example.com" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="customerPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="+880 ..." />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="shippingAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Shipping address</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={2} placeholder="Full address" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="couponCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Coupon code (optional)</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="DISCOUNT10" className="uppercase" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <div className="flex items-center justify-between">
                <FormLabel>Items</FormLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ productId: "", quantity: 1 })}
                >
                  <Plus className="size-4 mr-1" /> Add item
                </Button>
              </div>
              <div className="space-y-2 mt-2">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex flex-wrap items-end gap-2 rounded border p-2">
                    <FormField
                      control={form.control}
                      name={`items.${index}.productId`}
                      render={({ field: f }) => (
                        <FormItem className="flex-1 min-w-[180px]">
                          <FormControl>
                            <Select
                              value={f.value}
                              onValueChange={f.onChange}
                              disabled={!products.length}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select product" />
                              </SelectTrigger>
                              <SelectContent>
                                {products.map((p) => (
                                  <SelectItem key={p.id} value={p.id}>
                                    {p.name} — {formatCurrency(p.price, { currency, noDecimals: true })}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`items.${index}.quantity`}
                      render={({ field: f }) => (
                        <FormItem className="w-24">
                          <FormLabel className="sr-only">Qty</FormLabel>
                          <FormControl>
                            <Input type="number" min={1} {...f} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => remove(index)}
                      disabled={fields.length <= 1}
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
              {form.formState.errors.items?.message && (
                <p className="text-destructive text-sm mt-1">{form.formState.errors.items.message}</p>
              )}
              <p className="text-muted-foreground text-sm mt-2">
                Subtotal: {formatCurrency(subtotal, { currency, noDecimals: true })}
                {form.watch("couponCode") && " (discount applied on submit)"}
              </p>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Creating…" : "Create order"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
