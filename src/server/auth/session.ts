import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE } from "@/lib/auth-cookies";
import { verifyAuthToken } from "@/lib/auth";

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return null;

  const payload = await verifyAuthToken(token);
  if (!payload) return null;

  return await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true, name: true, createdAt: true, updatedAt: true },
  });
}

