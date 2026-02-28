import { getCategories, getProducts } from "@/server/ecommerce/queries";

import { InventoryTable } from "./_components/inventory-table";

export default async function InventoryPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  const lowStock = products.filter((p) => p.stock <= p.lowStockThreshold);
  return (
    <div className="@container/main flex flex-col gap-4">
      {lowStock.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
          <p className="font-medium text-amber-800 dark:text-amber-200">
            Low stock alert: {lowStock.length} product(s) at or below threshold.
          </p>
        </div>
      )}
      <InventoryTable products={products} categories={categories} />
    </div>
  );
}
