import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getDoctor, lookupBookings } from "@/lib/data";
import { dayOfWeekFromISO, generateSlots, isValidISODate, timeToMin, toISODate } from "@/lib/slots";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  if (q.length < 5) {
    return NextResponse.json({ bookings: [], message: "أدخل رقم الحجز أو رقم الموبايل كاملًا" });
  }
  return NextResponse.json({ bookings: lookupBookings(q) });
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }

  const doctorId = Number(body.doctorId);
  const date = String(body.date ?? "");
  const time = String(body.time ?? "");
  const name = String(body.name ?? "").trim().replace(/\s+/g, " ");
  const phone = String(body.phone ?? "").trim();
  const notes = String(body.notes ?? "").trim().slice(0, 280);

  if (!Number.isInteger(doctorId) || doctorId <= 0) return NextResponse.json({ error: "اختر الطبيب أولًا" }, { status: 400 });
  if (!isValidISODate(date)) return NextResponse.json({ error: "اختر تاريخًا صحيحًا" }, { status: 400 });
  if (!/^\d{2}:\d{2}$/.test(time)) return NextResponse.json({ error: "اختر وقت الموعد" }, { status: 400 });
  if (name.length < 3) return NextResponse.json({ error: "اكتب اسم المريض كاملًا" }, { status: 400 });
  if (!/^01[0-9]{9}$/.test(phone)) return NextResponse.json({ error: "أدخل رقم موبايل مصري صحيح (11 رقمًا يبدأ بـ 01)" }, { status: 400 });

  const doctor = getDoctor(doctorId);
  if (!doctor || !doctor.active) return NextResponse.json({ error: "الطبيب غير متاح حاليًا" }, { status: 404 });

  const now = new Date();
  const today = toISODate(now);
  if (date < today) return NextResponse.json({ error: "لا يمكن الحجز في تاريخ سابق" }, { status: 400 });
  if (!doctor.work_days.split(",").includes(String(dayOfWeekFromISO(date)))) {
    return NextResponse.json({ error: "الطبيب لا يعمل في هذا اليوم" }, { status: 400 });
  }

  const allowed = generateSlots(doctor.start_time, doctor.end_time, doctor.slot_minutes);
  if (!allowed.includes(time)) {
    return NextResponse.json({ error: "هذا الوقت خارج ساعات عمل الطبيب" }, { status: 400 });
  }
  const nowMin = now.getHours() * 60 + now.getMinutes();
  if (date === today && timeToMin(time) < nowMin + 30) {
    return NextResponse.json({ error: "انتهى وقت هذا الموعد — اختر وقتًا لاحقًا" }, { status: 400 });
  }

  const db = getDb();
  const clash = db
    .prepare("SELECT id FROM appointments WHERE doctor_id = ? AND date = ? AND time = ? AND status != 'cancelled'")
    .get(doctorId, date, time);
  if (clash) return NextResponse.json({ error: "تم حجز هذا الوقت للتو — اختر وقتًا آخر" }, { status: 409 });

  let code = "";
  for (let attempt = 0; attempt < 8; attempt++) {
    const candidate = `MW-${10000 + Math.floor(Math.random() * 90000)}`;
    const exists = db.prepare("SELECT id FROM appointments WHERE code = ?").get(candidate);
    if (!exists) {
      code = candidate;
      break;
    }
  }
  if (!code) return NextResponse.json({ error: "تعذر إنشاء رقم الحجز، حاول مرة أخرى" }, { status: 500 });

  const createdAt = `${today} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const res = db
    .prepare(
      `INSERT INTO appointments (code, doctor_id, patient_name, patient_phone, date, time, status, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'confirmed', ?, ?)`
    )
    .run(code, doctorId, name, phone, date, time, notes || null, createdAt);

  return NextResponse.json(
    {
      booking: {
        id: Number(res.lastInsertRowid),
        code,
        doctorId,
        doctorName: doctor.name,
        specialty: doctor.specialty_name,
        branch: doctor.branch,
        fee: doctor.fee,
        patientName: name,
        patientPhone: phone,
        date,
        time,
        status: "confirmed",
      },
    },
    { status: 201 }
  );
}
