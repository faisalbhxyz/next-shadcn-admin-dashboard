import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "@/server/auth/session";
import { pinProduct, unpinProduct } from "@/server/admin/homepage-sections";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PostBodySchema = z.object({
  product_id: z.string().min(1),
  sort_order: z.number().int().min(0).optional(),
});

type Params = Promise<{ sectionKey: string }>;

export async function POST(request: Request, { params }: { params: Params }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { sectionKey } = await params;
    const body = await request.json();
    const parsed = PostBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }
    const pinned = await pinProduct(sectionKey, parsed.data.product_id, parsed.data.sort_order ?? 999);
    if (!pinned) {
      return NextResponse.json({ error: "Section not found or product already pinned" }, { status: 404 });
    }
    return NextResponse.json(pinned);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to pin product" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Params }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { sectionKey } = await params;
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId") ?? searchParams.get("product_id");
    if (!productId) {
      return NextResponse.json({ error: "productId is required" }, { status: 400 });
    }
    const ok = await unpinProduct(sectionKey, productId);
    if (!ok) {
      return NextResponse.json({ error: "Section not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to unpin product" }, { status: 500 });
  }
}
