import { NextResponse } from "next/server";
import { getDb, verifyPassword } from "@/lib/db";
import { createToken, SESSION_COOKIE, type Role, type SessionUser } from "@/lib/auth";

interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
  doctor_id: number | null;
}

export async function POST(req: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }
  const email = String(body.email ?? "").trim();
  const password = String(body.password ?? "");
  if (!email || !password) {
    return NextResponse.json({ error: "أدخل البريد الإلكتروني وكلمة المرور" }, { status: 400 });
  }
  const db = getDb();
  const row = db
    .prepare("SELECT id, name, email, password_hash, role, doctor_id FROM users WHERE lower(email) = lower(?)")
    .get(email) as unknown as UserRow | undefined;
  if (!row || !verifyPassword(password, row.password_hash)) {
    return NextResponse.json({ error: "بيانات الدخول غير صحيحة" }, { status: 401 });
  }
  const user: SessionUser = { id: row.id, name: row.name, email: row.email, role: row.role, doctorId: row.doctor_id ?? null };
  const res = NextResponse.json({ user });
  res.cookies.set(SESSION_COOKIE, createToken(user), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
