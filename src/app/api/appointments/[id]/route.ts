import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";

const ALLOWED = ["pending", "confirmed", "completed", "cancelled"] as const;

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });

  const { id } = await ctx.params;
  const apptId = Number(id);
  if (!Number.isInteger(apptId)) return NextResponse.json({ error: "معرّف غير صالح" }, { status: 400 });

  let body: { status?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }
  const status = String(body.status ?? "");
  if (!(ALLOWED as readonly string[]).includes(status)) {
    return NextResponse.json({ error: "حالة غير معروفة" }, { status: 400 });
  }

  const db = getDb();
  const appt = db.prepare("SELECT id, doctor_id, status FROM appointments WHERE id = ?").get(apptId) as unknown as
    | { id: number; doctor_id: number; status: string }
    | undefined;
  if (!appt) return NextResponse.json({ error: "الموعد غير موجود" }, { status: 404 });

  if (session.role === "doctor" && appt.doctor_id !== session.doctorId) {
    return NextResponse.json({ error: "يمكنك تعديل مواعيدك فقط" }, { status: 403 });
  }

  db.prepare("UPDATE appointments SET status = ? WHERE id = ?").run(status, apptId);
  return NextResponse.json({ ok: true, status });
}
