import { getCategories, getProducts } from "@/server/ecommerce/queries";

import { ProductsTable } from "./_components/products-table";

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return (
    <div className="@container/main flex flex-col gap-4">
      <ProductsTable initialProducts={products} categories={categories} />
    </div>
  );
}
