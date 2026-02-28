import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "@/server/auth/session";
import { createSection, getHomepageSections } from "@/server/admin/homepage-sections";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CreateBodySchema = z.object({
  sectionKey: z.string().min(1).regex(/^[a-z0-9_]+$/, "Use only lowercase letters, numbers, and underscores"),
  title: z.string().min(1),
  icon: z.string().min(1),
  mode: z.enum(["auto", "manual", "hybrid"]).optional(),
  maxItems: z.number().int().min(2).max(16).optional(),
  autoDays: z.number().int().min(7).max(90).optional(),
  autoCategory: z.string().optional(),
  isActive: z.boolean().optional(),
  displayOrder: z.number().int().optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const sections = await getHomepageSections();
    return NextResponse.json(sections);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to fetch sections" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const parsed = CreateBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }
    const section = await createSection(parsed.data);
    return NextResponse.json(section, { status: 201 });
  } catch (e) {
    console.error(e);
    if (e instanceof Error && "code" in e && (e as { code?: string }).code === "P2002") {
      return NextResponse.json({ error: "A section with this key already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to create section" }, { status: 500 });
  }
}
