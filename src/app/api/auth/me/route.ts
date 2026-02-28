import { NextResponse } from "next/server";

import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE } from "@/lib/auth-cookies";
import { verifyAuthToken } from "@/lib/auth";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return NextResponse.json({ user: null }, { status: 200 });

  const payload = await verifyAuthToken(token);
  if (!payload) return NextResponse.json({ user: null }, { status: 200 });

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true, name: true },
  });

  return NextResponse.json({ user }, { status: 200 });
}

