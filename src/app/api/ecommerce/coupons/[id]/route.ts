import { NextResponse } from "next/server";

import { deleteCoupon, updateCoupon } from "@/server/ecommerce/mutations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export async function PATCH(request: Request, { params }: { params: Params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const payload: Parameters<typeof updateCoupon>[1] = {};
    if (body.code != null) payload.code = String(body.code);
    if (body.type != null) payload.type = body.type as any;
    if (body.value != null) payload.value = Number(body.value);
    if (body.minOrder !== undefined) payload.minOrder = body.minOrder == null || String(body.minOrder) === "" ? undefined : Number(body.minOrder);
    if (body.maxUses != null) payload.maxUses = Number(body.maxUses);
    if (body.usedCount != null) payload.usedCount = Number(body.usedCount);
    if (body.validFrom != null) payload.validFrom = String(body.validFrom);
    if (body.validTo != null) payload.validTo = String(body.validTo);
    if (body.isActive != null) payload.isActive = Boolean(body.isActive);

    const updated = await updateCoupon(id, payload as any);
    return NextResponse.json(updated);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update coupon" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Params }) {
  try {
    const { id } = await params;
    await deleteCoupon(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to delete coupon" }, { status: 500 });
  }
}

