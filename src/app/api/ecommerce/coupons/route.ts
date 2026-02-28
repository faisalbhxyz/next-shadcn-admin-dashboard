import { NextResponse } from "next/server";

import { createCoupon } from "@/server/ecommerce/mutations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const code = String(body.code ?? "").trim();
    const type = body.type as "percentage" | "fixed";
    const value = Number(body.value);
    const minOrder = body.minOrder != null && String(body.minOrder) !== "" ? Number(body.minOrder) : undefined;
    const maxUses = Number(body.maxUses);
    const usedCount = body.usedCount != null ? Number(body.usedCount) : 0;
    const validFrom = String(body.validFrom ?? "");
    const validTo = String(body.validTo ?? "");
    const isActive = body.isActive !== false;

    if (!code) return NextResponse.json({ error: "Code is required" }, { status: 400 });
    if (type !== "percentage" && type !== "fixed") {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }
    if (Number.isNaN(value) || value <= 0) {
      return NextResponse.json({ error: "Invalid value" }, { status: 400 });
    }
    if (minOrder != null && (Number.isNaN(minOrder) || minOrder < 0)) {
      return NextResponse.json({ error: "Invalid minOrder" }, { status: 400 });
    }
    if (Number.isNaN(maxUses) || maxUses < 0) {
      return NextResponse.json({ error: "Invalid maxUses" }, { status: 400 });
    }
    if (Number.isNaN(usedCount) || usedCount < 0) {
      return NextResponse.json({ error: "Invalid usedCount" }, { status: 400 });
    }
    if (!validFrom || !validTo) {
      return NextResponse.json({ error: "validFrom and validTo are required" }, { status: 400 });
    }

    const coupon = await createCoupon({
      code,
      type,
      value,
      minOrder,
      maxUses,
      usedCount,
      validFrom,
      validTo,
      isActive,
    });
    return NextResponse.json(coupon);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create coupon" }, { status: 500 });
  }
}

