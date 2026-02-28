import { getCategories } from "@/server/ecommerce/queries";

import { CategoriesTable } from "./_components/categories-table";

export default async function CategoriesPage() {
  const categories = await getCategories();
  return (
    <div className="@container/main flex flex-col gap-4">
      <CategoriesTable initialCategories={categories} />
    </div>
  );
}
