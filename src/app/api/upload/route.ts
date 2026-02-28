import { NextResponse } from "next/server";
import { saveUploadedImage } from "@/lib/uploads";

/**
 * POST /api/upload
 * Accepts a single image file (e.g. for product description rich text).
 * Body: FormData with key "file" (the image file).
 * Returns: { url: "/uploads/xxx" }
 */
export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Missing or invalid file" },
        { status: 400 },
      );
    }
    const url = await saveUploadedImage(file);
    return NextResponse.json({ url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
