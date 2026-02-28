import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "@/server/auth/session";
import { updateSectionSettings } from "@/server/admin/homepage-sections";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BodySchema = z.object({
  mode: z.enum(["auto", "manual", "hybrid"]).optional(),
  maxItems: z.number().int().min(2).max(16).optional(),
  autoDays: z.number().int().min(7).max(90).optional(),
  autoCategory: z.string().optional(),
  isActive: z.boolean().optional(),
});

type Params = Promise<{ sectionKey: string }>;

export async function PUT(request: Request, { params }: { params: Params }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { sectionKey } = await params;
    const body = await request.json();
    const parsed = BodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }
    const updated = await updateSectionSettings(sectionKey, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Section not found" }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
