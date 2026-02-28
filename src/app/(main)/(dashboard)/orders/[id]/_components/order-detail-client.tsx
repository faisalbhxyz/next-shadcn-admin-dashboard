"use client";

import * as React from "react";
import { toast } from "sonner";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useCurrency } from "@/contexts/currency-context";
import { formatCurrency } from "@/lib/utils";
import type { Order, OrderStatus } from "@/data/ecommerce/types";

export function OrderDetailClient({ order: initialOrder }: { order: Order }) {
  const currency = useCurrency();
  const [order, setOrder] = React.useState(initialOrder);

  const updateStatus = async (status: OrderStatus) => {
    try {
      const res = await fetch(`/api/ecommerce/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update");
      const updated = await res.json();
      setOrder(updated);
      toast.success(`Status updated to ${status}`);
    } catch {
      toast.error("Failed to update status");
    }
  };

  const totalAfterDiscount = order.total - (order.discount ?? 0);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Order details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Status</span>
            <Select value={order.status} onValueChange={updateStatus}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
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
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Date</span>
            <span>{new Date(order.createdAt).toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Shipping address</span>
            <span className="text-right">{order.shippingAddress}</span>
          </div>
          {order.couponCode && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Coupon</span>
              <Badge variant="secondary">{order.couponCode}</Badge>
            </div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Customer</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="font-medium">{order.customerName}</p>
          <p className="text-muted-foreground text-sm">{order.customerEmail}</p>
        </CardContent>
      </Card>
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Items</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {order.items.map((item, i) => (
              <li key={i} className="flex justify-between border-b pb-2 last:border-0">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>{formatCurrency(item.price * item.quantity, { currency, noDecimals: true })}</span>
              </li>
            ))}
          </ul>
          <Separator className="my-4" />
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatCurrency(order.total, { currency, noDecimals: true })}</span>
            </div>
            {order.discount != null && order.discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-{formatCurrency(order.discount, { currency, noDecimals: true })}</span>
              </div>
            )}
            <div className="flex justify-between font-medium text-base pt-2">
              <span>Total</span>
              <span>{formatCurrency(totalAfterDiscount, { currency, noDecimals: true })}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
