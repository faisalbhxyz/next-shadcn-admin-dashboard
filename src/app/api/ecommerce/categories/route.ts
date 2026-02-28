import { NextResponse } from "next/server";

import { createCategory } from "@/server/ecommerce/mutations";
import { getCategories } from "@/server/ecommerce/queries";
import { saveUploadedImage } from "@/lib/uploads";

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
    const activeOnly = searchParams.get("activeOnly") === "true";
    let categories = await getCategories();
    if (activeOnly) categories = categories.filter((c) => c.isActive);
    return NextResponse.json(categories, { headers: CORS_HEADERS });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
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

    const imageFile = form?.get("image");
    const image =
      isMultipart && imageFile instanceof File && imageFile.size > 0
        ? await saveUploadedImage(imageFile)
        : (body?.image as string | undefined);

    const category = await createCategory({
      name: isMultipart ? String(form?.get("name") ?? "") : body.name,
      slug: isMultipart ? String(form?.get("slug") ?? "") : body.slug,
      description: isMultipart ? String(form?.get("description") ?? "") : (body.description ?? ""),
      image,
      parentId: isMultipart ? (String(form?.get("parentId") ?? "") || null) : (body.parentId ?? null),
      isActive: isMultipart
        ? String(form?.get("isActive") ?? "true") !== "false"
        : body.isActive !== false,
    });
    return NextResponse.json(category);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
