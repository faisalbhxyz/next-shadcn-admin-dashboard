import { NextResponse } from "next/server";

import { createOrder } from "@/server/ecommerce/mutations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

type CreateOrderPayload = {
  customer: { name: string; email: string; phone: string };
  items: { productId: string; name: string; quantity: number; price: number; image?: string }[];
  shippingAddress: string;
  couponCode?: string;
};

function parseBody(body: unknown): CreateOrderPayload | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const customer = b.customer;
  if (!customer || typeof customer !== "object") return null;
  const c = customer as Record<string, unknown>;
  if (typeof c.name !== "string" || typeof c.email !== "string") return null;
  const items = b.items;
  if (!Array.isArray(items) || items.length === 0) return null;
  for (const i of items) {
    if (!i || typeof i !== "object") return null;
    const item = i as Record<string, unknown>;
    if (item.name == null || item.price == null || item.quantity == null) return null;
  }
  if (typeof b.shippingAddress !== "string" || !b.shippingAddress.trim()) return null;
  return {
    customer: {
      name: String(c.name),
      email: String(c.email).trim().toLowerCase(),
      phone: typeof c.phone === "string" ? c.phone : "",
    },
    items: items.map((i) => {
      const item = i as Record<string, unknown>;
      return {
        productId: String(item.productId ?? ""),
        name: String(item.name),
        quantity: Number(item.quantity) || 0,
        price: Number(item.price) || 0,
        image: typeof item.image === "string" ? item.image : undefined,
      };
    }),
    shippingAddress: String(b.shippingAddress).trim(),
    couponCode: typeof b.couponCode === "string" ? b.couponCode.trim() || undefined : undefined,
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = parseBody(body);
    if (!parsed) {
      return NextResponse.json(
        { error: "Invalid body: need customer (name, email, phone?), items[], shippingAddress" },
        { status: 400, headers: CORS_HEADERS },
      );
    }
    const order = await createOrder(parsed);
    return NextResponse.json(order, { status: 201, headers: CORS_HEADERS });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500, headers: CORS_HEADERS },
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
