import { getReportsData } from "@/server/ecommerce/queries";

import { SalesReportChart } from "./_components/sales-report-chart";
import { TopProducts } from "./_components/top-products";

export default async function ReportsPage() {
  const { revenueChartData, topProductsWithQty } = await getReportsData();
  return (
    <div className="@container/main flex flex-col gap-6">
      <h1 className="font-semibold text-2xl">Reports & Analytics</h1>
      <SalesReportChart data={revenueChartData} />
      <TopProducts items={topProductsWithQty} />
    </div>
  );
}
