import { getCoupons } from "@/server/ecommerce/queries";

import { CouponsTable } from "./_components/coupons-table";

export default async function CouponsPage() {
  const coupons = await getCoupons();
  return (
    <div className="@container/main flex flex-col gap-4">
      <CouponsTable initialCoupons={coupons} />
    </div>
  );
}
