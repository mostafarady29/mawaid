import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "متاح لمدير النظام فقط" }, { status: 403 });

  const { id } = await ctx.params;
  const doctorId = Number(id);
  if (!Number.isInteger(doctorId)) return NextResponse.json({ error: "معرّف غير صالح" }, { status: 400 });

  let body: { active?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }
  const active = body.active ? 1 : 0;
  const db = getDb();
  const res = db.prepare("UPDATE doctors SET active = ? WHERE id = ?").run(active, doctorId);
  if (res.changes === 0) return NextResponse.json({ error: "الطبيب غير موجود" }, { status: 404 });
  return NextResponse.json({ ok: true, active });
}
