import { NextResponse } from "next/server";

import { updateProductStock } from "@/server/ecommerce/mutations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export async function PATCH(
  request: Request,
  { params }: { params: Params },
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const stock = Number(body.stock);
    if (Number.isNaN(stock) || stock < 0) {
      return NextResponse.json({ error: "Invalid stock" }, { status: 400 });
    }
    const product = await updateProductStock(id, stock);
    return NextResponse.json(product);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update stock" }, { status: 500 });
  }
}
