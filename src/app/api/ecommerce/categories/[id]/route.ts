import { NextResponse } from "next/server";

import { deleteCategory, updateCategory } from "@/server/ecommerce/mutations";
import { saveUploadedImage } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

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

    const category = await updateCategory(id, {
      name: isMultipart ? String(form?.get("name") ?? "") : body.name,
      slug: isMultipart ? String(form?.get("slug") ?? "") : body.slug,
      description: isMultipart ? String(form?.get("description") ?? "") : body.description,
      image: isMultipart ? image : body.image,
      parentId: isMultipart ? (String(form?.get("parentId") ?? "") || null) : body.parentId,
      isActive: isMultipart ? String(form?.get("isActive") ?? "true") !== "false" : body.isActive,
    });
    return NextResponse.json(category);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Params },
) {
  try {
    const { id } = await params;
    await deleteCategory(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to delete category" }, { status: 500 });
  }
}
