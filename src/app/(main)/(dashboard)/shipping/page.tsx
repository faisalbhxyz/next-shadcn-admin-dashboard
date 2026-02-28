import { getShippingZones } from "@/server/ecommerce/queries";

import { ShippingTable } from "./_components/shipping-table";

export default async function ShippingPage() {
  const shippingZones = await getShippingZones();
  return (
    <div className="@container/main flex flex-col gap-4">
      <ShippingTable zones={shippingZones} />
    </div>
  );
}
