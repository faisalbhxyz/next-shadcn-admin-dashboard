import { notFound } from "next/navigation";

import { getCategories, getProductById } from "@/server/ecommerce/queries";

import { ProductFormPage } from "../../_components/product-form-page";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getProductById(id),
    getCategories(),
  ]);
  if (!product) notFound();
  return <ProductFormPage product={product} categories={categories} />;
}
