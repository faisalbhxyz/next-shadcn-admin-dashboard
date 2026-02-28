import { NextResponse } from "next/server";

import { getCurrentUser } from "@/server/auth/session";
import { deleteSection, getHomepageSectionByKey } from "@/server/admin/homepage-sections";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = Promise<{ sectionKey: string }>;

export async function GET(_request: Request, { params }: { params: Params }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { sectionKey } = await params;
    const result = await getHomepageSectionByKey(sectionKey);
    if (!result) {
      return NextResponse.json({ error: "Section not found" }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to fetch section" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Params }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { sectionKey } = await params;
    const ok = await deleteSection(sectionKey);
    if (!ok) {
      return NextResponse.json({ error: "Section not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to delete section" }, { status: 500 });
  }
}
