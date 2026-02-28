import { NextResponse } from "next/server";

import { createShippingZone } from "@/server/ecommerce/mutations";
import { getShippingZones } from "@/server/ecommerce/queries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function GET() {
  try {
    const zones = await getShippingZones();
    return NextResponse.json(zones, { headers: CORS_HEADERS });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch shipping zones" },
      { status: 500, headers: CORS_HEADERS },
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const regions = Array.isArray(body.regions)
      ? body.regions.map((r: unknown) => String(r).trim()).filter(Boolean)
      : String(body.regions ?? "")
          .split(",")
          .map((r) => r.trim())
          .filter(Boolean);
    const price = Number(body.price);
    const freeAbove =
      body.freeAbove != null && String(body.freeAbove) !== "" ? Number(body.freeAbove) : undefined;

    if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });
    if (!regions.length) return NextResponse.json({ error: "At least one region is required" }, { status: 400 });
    if (Number.isNaN(price) || price < 0) return NextResponse.json({ error: "Invalid price" }, { status: 400 });
    if (freeAbove != null && (Number.isNaN(freeAbove) || freeAbove < 0)) {
      return NextResponse.json({ error: "Invalid freeAbove" }, { status: 400 });
    }

    const zone = await createShippingZone({ name, regions, price, freeAbove });
    return NextResponse.json(zone);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create shipping zone" }, { status: 500 });
  }
}

