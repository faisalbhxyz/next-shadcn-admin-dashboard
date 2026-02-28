import { NextResponse } from "next/server";

import { deleteBanner, updateBanner } from "@/server/ecommerce/mutations";
import { getBanners } from "@/server/ecommerce/queries";
import { saveUploadedImage } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

type Params = Promise<{ id: string }>;

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(
  _request: Request,
  { params }: { params: Params },
) {
  try {
    const { id } = await params;
    const banners = await getBanners();
    const banner = banners.find((b) => b.id === id);
    if (!banner) {
      return NextResponse.json({ error: "Banner not found" }, { status: 404, headers: CORS_HEADERS });
    }
    return NextResponse.json(banner, { headers: CORS_HEADERS });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to fetch banner" }, { status: 500, headers: CORS_HEADERS });
  }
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

    const imageFile = form?.get("image");
    const image =
      isMultipart && imageFile instanceof File && imageFile.size > 0
        ? await saveUploadedImage(imageFile)
        : undefined;

    const banner = await updateBanner(id, {
      title: isMultipart ? String(form?.get("title") ?? "") : body?.title,
      image: isMultipart ? image : body?.image,
      link: isMultipart
        ? (String(form?.get("link") ?? "") || null)
        : body?.link,
      sortOrder: isMultipart
        ? Number(form?.get("sortOrder") ?? 0)
        : body?.sortOrder,
      isActive:
        isMultipart
          ? String(form?.get("isActive") ?? "true") !== "false"
          : body?.isActive,
    });
    return NextResponse.json(banner);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update banner" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Params },
) {
  try {
    const { id } = await params;
    await deleteBanner(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to delete banner" }, { status: 500 });
  }
}
