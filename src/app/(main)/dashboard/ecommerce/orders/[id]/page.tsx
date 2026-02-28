import Link from "next/link";

import { ArrowLeft } from "@/components/icons";

import { Button } from "@/components/ui/button";
import { getOrderById } from "@/server/ecommerce/queries";

import { OrderDetailClient } from "./_components/order-detail-client";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderDetailPage({ params }: PageProps) {
  const { id } = await params;
  const order = await getOrderById(id);
  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-12">
        <p className="text-muted-foreground">Order not found.</p>
        <Button asChild variant="outline">
          <Link href="/dashboard/ecommerce/orders">
            <ArrowLeft />
            Back to Orders
          </Link>
        </Button>
      </div>
    );
  }
  return (
    <div className="@container/main flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/ecommerce/orders">
            <ArrowLeft />
          </Link>
        </Button>
        <h1 className="font-semibold text-2xl">Order {order.id}</h1>
      </div>
      <OrderDetailClient order={order} />
    </div>
  );
}
