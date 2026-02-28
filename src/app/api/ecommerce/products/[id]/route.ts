import { NextResponse } from "next/server";

import { deleteProduct, updateProduct } from "@/server/ecommerce/mutations";
import { getProductById } from "@/server/ecommerce/queries";
import { saveUploadedImages } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function GET(
  _request: Request,
  { params }: { params: Params },
) {
  try {
    const { id } = await params;
    const product = await getProductById(id);
    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404, headers: CORS_HEADERS },
      );
    }
    return NextResponse.json(product, { headers: CORS_HEADERS });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch product" },
      { status: 500, headers: CORS_HEADERS },
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function PATCH(
  request: Request,
  { params }: { params: Params },
) {
  try {
    const { id } = await params;
    const contentType = request.headers.get("content-type") ?? "";
    const isMultipart = contentType.includes("multipart/form-data");
    const body = isMultipart ? null : await request.json();
    const form = isMultipart ? await request.formData() : null;

    const uploadedImages = isMultipart
      ? await saveUploadedImages(
          form
            ?.getAll("images")
            .filter((x): x is File => x instanceof File && x.size > 0) ?? [],
        )
      : null;
    const hasNewImages = (uploadedImages?.length ?? 0) > 0;

    const product = await updateProduct(id, {
      name: isMultipart ? String(form?.get("name") ?? "") : body.name,
      description: isMultipart ? String(form?.get("description") ?? "") : body.description,
      price:
        (isMultipart ? form?.get("price") : body.price) != null
          ? Number(isMultipart ? form?.get("price") : body.price)
          : undefined,
      compareAtPrice:
        (isMultipart ? form?.get("compareAtPrice") : body.compareAtPrice) != null &&
        String(isMultipart ? form?.get("compareAtPrice") : body.compareAtPrice) !== ""
          ? Number(isMultipart ? form?.get("compareAtPrice") : body.compareAtPrice)
          : undefined,
      categoryId: isMultipart ? String(form?.get("categoryId") ?? "") : body.categoryId,
      stock:
        (isMultipart ? form?.get("stock") : body.stock) != null
          ? Number(isMultipart ? form?.get("stock") : body.stock)
          : undefined,
      lowStockThreshold:
        (isMultipart ? form?.get("lowStockThreshold") : body.lowStockThreshold) != null
          ? Number(isMultipart ? form?.get("lowStockThreshold") : body.lowStockThreshold)
          : undefined,
      sku: isMultipart ? String(form?.get("sku") ?? "") : body.sku,
      isActive: isMultipart ? String(form?.get("isActive") ?? "true") !== "false" : body.isActive,
      images: isMultipart ? (hasNewImages ? uploadedImages : undefined) : body.images,
    });
    return NextResponse.json(product);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Params },
) {
  try {
    const { id } = await params;
    await deleteProduct(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
