import { getEcommerceOverview } from "@/server/ecommerce/queries";

import { OverviewCards } from "./_components/overview-cards";
import { RevenueChart } from "./_components/revenue-chart";

export default async function EcommerceOverviewPage() {
  const { stats, revenueChartData } = await getEcommerceOverview();
  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <OverviewCards
        totalOrders={stats.totalOrders}
        totalRevenue={stats.totalRevenue}
        pendingOrders={stats.pendingOrders}
        totalCustomers={stats.totalCustomers}
        lowStockCount={stats.lowStockProducts}
      />
      <RevenueChart data={revenueChartData} />
    </div>
  );
}
