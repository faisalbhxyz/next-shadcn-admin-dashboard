import { NextResponse } from "next/server";

import { deleteShippingZone, updateShippingZone } from "@/server/ecommerce/mutations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export async function PATCH(request: Request, { params }: { params: Params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const payload: any = {};
    if (body.name != null) payload.name = String(body.name);
    if (body.regions !== undefined) {
      payload.regions = Array.isArray(body.regions)
        ? body.regions.map((r: unknown) => String(r).trim()).filter(Boolean)
        : String(body.regions ?? "")
            .split(",")
            .map((r) => r.trim())
            .filter(Boolean);
    }
    if (body.price != null) payload.price = Number(body.price);
    if (body.freeAbove !== undefined) {
      payload.freeAbove = body.freeAbove == null || String(body.freeAbove) === "" ? undefined : Number(body.freeAbove);
    }

    const zone = await updateShippingZone(id, payload);
    return NextResponse.json(zone);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update shipping zone" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Params }) {
  try {
    const { id } = await params;
    await deleteShippingZone(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to delete shipping zone" }, { status: 500 });
  }
}

