import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { NextRequest, NextResponse } from "next/server";
const cookieName = "meeraj_session";
const key = () => {
  const secret = process.env.AUTH_SECRET;
  if (!secret && process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET must be configured in production.");
  return new TextEncoder().encode(secret || "development-only-change-this-secret-32chars");
};
export type Session = { sub: string; email: string; role: "customer" | "admin" };
export async function setSession(user: Session) {
  const token = await new SignJWT({ email: user.email, role: user.role }).setProtectedHeader({ alg: "HS256" }).setSubject(user.sub).setIssuedAt().setExpirationTime("7d").sign(key());
  (await cookies()).set(cookieName, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
}
export async function getSession(): Promise<Session | null> {
  try { const token = (await cookies()).get(cookieName)?.value; if (!token) return null; const { payload } = await jwtVerify(token, key()); return { sub: payload.sub!, email: String(payload.email), role: payload.role as Session["role"] }; } catch { return null; }
}
export async function requireAdmin(req?: NextRequest) {
  let token = req?.cookies.get(cookieName)?.value;
  if (!req) token = (await cookies()).get(cookieName)?.value;
  try { if (!token) return null; const { payload } = await jwtVerify(token, key()); return payload.role === "admin" ? payload : null; } catch { return null; }
}
export function unauthorized() { return NextResponse.json({ error: "Administrator access required." }, { status: 403 }); }
