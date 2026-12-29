import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getDoctor } from "@/lib/data";
import { dayOfWeekFromISO, generateSlots, isValidISODate, timeToMin, toISODate } from "@/lib/slots";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const doctorId = Number(searchParams.get("doctorId"));
  const date = searchParams.get("date") || "";

  if (!Number.isInteger(doctorId) || doctorId <= 0) {
    return NextResponse.json({ error: "طبيب غير صالح" }, { status: 400 });
  }
  if (!isValidISODate(date)) {
    return NextResponse.json({ error: "تاريخ غير صالح" }, { status: 400 });
  }
  const doctor = getDoctor(doctorId);
  if (!doctor || !doctor.active) {
    return NextResponse.json({ error: "الطبيب غير متاح" }, { status: 404 });
  }

  const now = new Date();
  const today = toISODate(now);
  if (date < today) {
    return NextResponse.json({ slots: [], message: "لا يمكن الحجز في تاريخ سابق" });
  }
  const workDays = doctor.work_days.split(",");
  if (!workDays.includes(String(dayOfWeekFromISO(date)))) {
    return NextResponse.json({ slots: [], message: "الطبيب لا يعمل في هذا اليوم — اختر يومًا آخر" });
  }

  const db = getDb();
  const taken = db
    .prepare("SELECT time FROM appointments WHERE doctor_id = ? AND date = ? AND status != 'cancelled'")
    .all(doctorId, date) as unknown as { time: string }[];
  const takenSet = new Set(taken.map((t) => t.time));
  const minLead = now.getHours() * 60 + now.getMinutes() + 30;

  const slots = generateSlots(doctor.start_time, doctor.end_time, doctor.slot_minutes).filter(
    (t) => !takenSet.has(t) && !(date === today && timeToMin(t) < minLead)
  );

  return NextResponse.json({
    slots,
    message: slots.length ? null : "لا توجد أوقات متاحة في هذا اليوم — جرّب يومًا آخر",
  });
}
