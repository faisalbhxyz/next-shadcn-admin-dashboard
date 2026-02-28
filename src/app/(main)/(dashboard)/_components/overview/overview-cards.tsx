"use client";

import { Package, ShoppingCart, TrendingUp, Users, AlertTriangle } from "@/components/icons";

import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCurrency } from "@/contexts/currency-context";
import { formatCurrency } from "@/lib/utils";

interface OverviewCardsProps {
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  totalCustomers: number;
  lowStockCount: number;
}

export function OverviewCards({
  totalOrders,
  totalRevenue,
  pendingOrders,
  totalCustomers,
  lowStockCount,
}: OverviewCardsProps) {
  const currency = useCurrency();
  return (
    <div className="grid @5xl/main:grid-cols-4 @xl/main:grid-cols-2 grid-cols-1 gap-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs dark:*:data-[slot=card]:bg-card">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Revenue</CardDescription>
          <CardTitle className="font-semibold @[250px]/card:text-3xl text-2xl tabular-nums">
            {formatCurrency(totalRevenue, { currency, noDecimals: true })}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <TrendingUp className="size-3" />
              All time
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm text-muted-foreground">
          Total sales from all orders
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Orders</CardDescription>
          <CardTitle className="font-semibold @[250px]/card:text-3xl text-2xl tabular-nums">{totalOrders}</CardTitle>
          <CardAction>
            <Badge variant="outline">
              <ShoppingCart className="size-3" />
              Orders
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm text-muted-foreground">
          {pendingOrders} pending / processing
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Customers</CardDescription>
          <CardTitle className="font-semibold @[250px]/card:text-3xl text-2xl tabular-nums">{totalCustomers}</CardTitle>
          <CardAction>
            <Badge variant="outline">
              <Users className="size-3" />
              Customers
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm text-muted-foreground">
          Registered customers
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Low Stock Alerts</CardDescription>
          <CardTitle className="font-semibold @[250px]/card:text-3xl text-2xl tabular-nums">{lowStockCount}</CardTitle>
          <CardAction>
            {lowStockCount > 0 ? (
              <Badge variant="destructive">
                <AlertTriangle className="size-3" />
                Action needed
              </Badge>
            ) : (
              <Badge variant="outline">
                <Package className="size-3" />
                OK
              </Badge>
            )}
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm text-muted-foreground">
          Products at or below threshold
        </CardFooter>
      </Card>
    </div>
  );
}
