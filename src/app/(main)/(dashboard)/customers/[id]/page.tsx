import Link from "next/link";

import { ArrowLeft } from "@/components/icons";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCustomerById, getSettings } from "@/server/ecommerce/queries";
import { formatCurrency } from "@/lib/utils";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [data, settings] = await Promise.all([getCustomerById(id), getSettings()]);
  const currency = settings.currency;

  if (!data) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <p className="text-muted-foreground">Customer not found.</p>
        <Button asChild variant="outline">
          <Link href="/customers">
            <ArrowLeft />
            Back to Customers
          </Link>
        </Button>
      </div>
    );
  }

  const { customer, orders: customerOrders } = data;

  return (
    <div className="@container/main flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/customers">
            <ArrowLeft />
          </Link>
        </Button>
        <h1 className="font-semibold text-2xl">{customer.name}</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm">{customer.email}</p>
            <p className="text-muted-foreground text-sm">{customer.phone}</p>
            <p className="text-muted-foreground text-sm">
              Joined {new Date(customer.createdAt).toLocaleDateString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm">
              <span className="text-muted-foreground">Orders:</span> {customer.ordersCount}
            </p>
            <p className="text-sm">
              <span className="text-muted-foreground">Total spent:</span>{" "}
              {formatCurrency(customer.totalSpent, { currency, noDecimals: true })}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Order history</CardTitle>
        </CardHeader>
        <CardContent>
          {customerOrders.length === 0 ? (
            <p className="text-muted-foreground text-sm">No orders yet.</p>
          ) : (
            <ul className="space-y-2">
              {customerOrders.map((order) => (
                <li
                  key={order.id}
                  className="flex items-center justify-between border-b py-2 last:border-0"
                >
                  <Link
                    href={`/orders/${order.id}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {order.id}
                  </Link>
                  <span className="text-muted-foreground text-sm">
                    {formatCurrency(order.total - (order.discount ?? 0), {
                      currency,
                      noDecimals: true,
                    })}{" "}
                    · {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
