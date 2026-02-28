import { SignJWT, jwtVerify } from "jose";

export const AUTH_COOKIE_NAME = "ecomdash_session";

type AuthTokenPayload = {
  sub: string; // userId
  email: string;
  name?: string | null;
};

function getAuthSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET is not set");
  }
  return new TextEncoder().encode(secret);
}

export async function signAuthToken(payload: AuthTokenPayload, expiresInSeconds: number) {
  const now = Math.floor(Date.now() / 1000);
  return await new SignJWT({ email: payload.email, name: payload.name ?? null })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt(now)
    .setExpirationTime(now + expiresInSeconds)
    .setSubject(payload.sub)
    .sign(getAuthSecret());
}

export async function verifyAuthToken(token: string): Promise<AuthTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret(), { algorithms: ["HS256"] });
    const sub = typeof payload.sub === "string" ? payload.sub : null;
    const email = typeof payload.email === "string" ? payload.email : null;
    const name = payload.name;
    if (!sub || !email) return null;
    return { sub, email, name: typeof name === "string" ? name : name === null ? null : undefined };
  } catch {
    return null;
  }
}

