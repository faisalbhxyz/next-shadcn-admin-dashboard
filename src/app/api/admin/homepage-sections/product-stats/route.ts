import { NextResponse } from "next/server";

import { getCurrentUser } from "@/server/auth/session";
import { getProductSalesCounts } from "@/server/admin/homepage-sections";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(request.url);
    const days = Math.min(90, Math.max(7, Number(searchParams.get("days")) || 90));
    const counts = await getProductSalesCounts(days);
    return NextResponse.json(counts);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to fetch product stats" }, { status: 500 });
  }
}
