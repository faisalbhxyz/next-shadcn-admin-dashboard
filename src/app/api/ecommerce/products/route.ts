import { NextResponse } from "next/server";

import { createProduct } from "@/server/ecommerce/mutations";
import { getProductsForStore } from "@/server/ecommerce/queries";
import { saveUploadedImages } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get("activeOnly");
    const categoryId = searchParams.get("categoryId") ?? undefined;
    const limitParam = searchParams.get("limit");
    const limit = limitParam ? Math.min(Number.parseInt(limitParam, 10) || 100, 100) : undefined;

    const products = await getProductsForStore({
      activeOnly: activeOnly === "false" ? false : true,
      categoryId,
      limit,
    });
    return NextResponse.json(products, {
      headers: CORS_HEADERS,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500, headers: CORS_HEADERS },
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    const isMultipart = contentType.includes("multipart/form-data");
    const body = isMultipart ? null : await request.json();

    const form = isMultipart ? await request.formData() : null;
    const images = isMultipart
      ? await saveUploadedImages(
          form
            ?.getAll("images")
            .filter((x): x is File => x instanceof File && x.size > 0) ?? [],
        )
      : (body?.images as unknown);

    const product = await createProduct({
      name: isMultipart ? String(form?.get("name") ?? "") : body.name,
      description: isMultipart ? String(form?.get("description") ?? "") : (body.description ?? ""),
      price: Number(isMultipart ? form?.get("price") : body.price),
      compareAtPrice:
        (isMultipart ? form?.get("compareAtPrice") : body.compareAtPrice) != null &&
        String(isMultipart ? form?.get("compareAtPrice") : body.compareAtPrice) !== ""
          ? Number(isMultipart ? form?.get("compareAtPrice") : body.compareAtPrice)
          : undefined,
      categoryId: isMultipart ? String(form?.get("categoryId") ?? "") : body.categoryId,
      stock: Number(isMultipart ? form?.get("stock") : body.stock),
      lowStockThreshold: Number(isMultipart ? form?.get("lowStockThreshold") : body.lowStockThreshold),
      sku: isMultipart ? String(form?.get("sku") ?? "") : (body.sku ?? ""),
      isActive: isMultipart
        ? String(form?.get("isActive") ?? "true") !== "false"
        : body.isActive !== false,
      images: Array.isArray(images) ? images : undefined,
    });
    return NextResponse.json(product);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
