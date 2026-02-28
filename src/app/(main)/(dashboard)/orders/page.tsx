import { getOrders } from "@/server/ecommerce/queries";

import { OrdersTable } from "./_components/orders-table";

export default async function OrdersPage() {
  const orders = await getOrders();
  return (
    <div className="@container/main flex flex-col gap-4">
      <OrdersTable initialOrders={orders} />
    </div>
  );
}
