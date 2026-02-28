import { NextResponse } from "next/server";

import { getSettings } from "@/server/ecommerce/queries";
import { updateSettings } from "@/server/ecommerce/mutations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await getSettings();
    return NextResponse.json(settings);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to load settings" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const settings = await updateSettings({
      siteName: body.siteName,
      currency: body.currency,
      lowStockAlertThreshold:
        body.lowStockAlertThreshold != null ? Number(body.lowStockAlertThreshold) : undefined,
      paymentGateways: body.paymentGateways,
    });
    return NextResponse.json(settings);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
