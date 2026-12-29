import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { listDoctors } from "@/lib/data";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const specialty = searchParams.get("specialty") || undefined;
  return NextResponse.json({ doctors: listDoctors({ specialty }) });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "متاح لمدير النظام فقط" }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const title = String(body.title ?? "").trim();
  const specialtyId = Number(body.specialtyId);
  const branch = String(body.branch ?? "").trim();
  const fee = Number(body.fee);
  const start = String(body.startTime ?? "10:00");
  const end = String(body.endTime ?? "18:00");
  const experience = Number(body.experience ?? 5) || 5;

  if (name.length < 4) return NextResponse.json({ error: "اكتب اسم الطبيب كاملًا (د. …)" }, { status: 400 });
  if (!title) return NextResponse.json({ error: "أدخل المسمى الوظيفي" }, { status: 400 });
  if (!Number.isInteger(specialtyId)) return NextResponse.json({ error: "اختر التخصص" }, { status: 400 });
  if (!branch) return NextResponse.json({ error: "أدخل الفرع" }, { status: 400 });
  if (!Number.isFinite(fee) || fee < 50 || fee > 5000) return NextResponse.json({ error: "الرسوم يجب أن تكون بين 50 و 5000 جنيه" }, { status: 400 });
  if (!/^\d{2}:\d{2}$/.test(start) || !/^\d{2}:\d{2}$/.test(end) || start >= end) {
    return NextResponse.json({ error: "وقت البداية يجب أن يكون قبل وقت النهاية" }, { status: 400 });
  }

  const db = getDb();
  const spec = db.prepare("SELECT id FROM specialties WHERE id = ?").get(specialtyId);
  if (!spec) return NextResponse.json({ error: "التخصص غير موجود" }, { status: 400 });

  const colors = ["teal", "rose", "amber", "sky", "indigo", "emerald", "slate", "fuchsia"];
  const count = (db.prepare("SELECT COUNT(*) AS c FROM doctors").get() as { c: number }).c;
  const res = db
    .prepare(
      `INSERT INTO doctors (name, specialty_id, title, fee, branch, start_time, end_time, slot_minutes, work_days, rating, reviews, experience_years, color, active)
       VALUES (?, ?, ?, ?, ?, ?, ?, 30, '0,1,2,3,4,6', 4.8, 0, ?, ?, 1)`
    )
    .run(name, specialtyId, title, fee, branch, start, end, experience, colors[count % colors.length]);
  return NextResponse.json({ ok: true, id: Number(res.lastInsertRowid) }, { status: 201 });
}
