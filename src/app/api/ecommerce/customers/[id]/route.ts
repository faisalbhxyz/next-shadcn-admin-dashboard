import { NextResponse } from "next/server";

import { deleteCustomer, updateCustomer } from "@/server/ecommerce/mutations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export async function PATCH(request: Request, { params }: { params: Params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const payload: any = {};
    if (body.name != null) payload.name = String(body.name);
    if (body.email != null) payload.email = String(body.email);
    if (body.phone != null) payload.phone = String(body.phone);

    const customer = await updateCustomer(id, payload);
    return NextResponse.json(customer);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update customer" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Params }) {
  try {
    const { id } = await params;
    await deleteCustomer(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to delete customer" }, { status: 500 });
  }
}

