import { getBanners } from "@/server/ecommerce/queries";

import { BannersTable } from "./_components/banners-table";

export default async function BannersPage() {
  const banners = await getBanners();
  return (
    <div className="@container/main flex flex-col gap-4">
      <BannersTable initialBanners={banners} />
    </div>
  );
}
