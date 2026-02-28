import { NextResponse } from "next/server";

import { validateCoupon } from "@/server/ecommerce/mutations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const code = typeof body.code === "string" ? body.code.trim() : "";
    const subtotal = Number(body.subtotal);
    if (Number.isNaN(subtotal) || subtotal < 0) {
      return NextResponse.json(
        { error: "Invalid subtotal" },
        { status: 400, headers: CORS_HEADERS },
      );
    }
    const result = await validateCoupon(code, subtotal);
    return NextResponse.json(result, { headers: CORS_HEADERS });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to validate coupon" },
      { status: 500, headers: CORS_HEADERS },
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
