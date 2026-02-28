import { getCategories } from "@/server/ecommerce/queries";

import { ProductFormPage } from "../_components/product-form-page";

export default async function NewProductPage() {
  const categories = await getCategories();
  return <ProductFormPage product={null} categories={categories} />;
}
