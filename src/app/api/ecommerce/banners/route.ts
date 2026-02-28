import { NextResponse } from "next/server";

import { createBanner } from "@/server/ecommerce/mutations";
import { getBanners } from "@/server/ecommerce/queries";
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
    const activeOnly = searchParams.get("activeOnly");
    let banners = await getBanners();
    if (activeOnly !== "false") {
      banners = banners.filter((b) => b.isActive);
    }
    return NextResponse.json(banners, { headers: CORS_HEADERS });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch banners" },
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

    if (!image) {
      return NextResponse.json({ error: "Image is required" }, { status: 400 });
    }

    const banner = await createBanner({
      title: isMultipart ? String(form?.get("title") ?? "") : body.title,
      image,
      link: isMultipart
        ? (String(form?.get("link") ?? "") || undefined)
        : (body.link ?? undefined),
      sortOrder: isMultipart
        ? Number(form?.get("sortOrder") ?? 0)
        : (body.sortOrder ?? 0),
      isActive: isMultipart
        ? String(form?.get("isActive") ?? "true") !== "false"
        : body.isActive !== false,
    });
    return NextResponse.json(banner);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create banner" }, { status: 500 });
  }
}
