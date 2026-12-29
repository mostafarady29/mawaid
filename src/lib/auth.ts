import crypto from "node:crypto";
import { cookies } from "next/headers";

export type Role = "admin" | "reception" | "doctor";

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  doctorId: number | null;
}

const SECRET = process.env.SESSION_SECRET || "mawaid-demo-secret-2026";
export const SESSION_COOKIE = "mawaid_session";

export function createToken(user: SessionUser): string {
  const payload = { u: user, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function readToken(token: string | undefined | null): SessionUser | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as { u: SessionUser; exp: number };
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload.u;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  return readToken(store.get(SESSION_COOKIE)?.value);
}
