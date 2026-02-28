import { NextResponse } from "next/server";

import { cookies } from "next/headers";
import { z } from "zod";

import { verifyAuthToken } from "@/lib/auth";
import { AUTH_COOKIE } from "@/lib/auth-cookies";
import { prisma } from "@/lib/prisma";

const BodySchema = z.object({
  name: z.string().min(1).max(100).optional(),
});

export async function PATCH(req: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const payload = await verifyAuthToken(token);
  if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = payload.sub;

  const json = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { name } = parsed.data;

  const user = await prisma.user.update({
    where: { id: userId },
    data: { name: name?.trim() ?? null },
    select: { id: true, email: true, name: true },
  });

  return NextResponse.json({ user }, { status: 200 });
}
