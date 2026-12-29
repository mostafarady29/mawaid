"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { DoctorRow, SpecialtyRow } from "@/lib/data";
import { formatArabicDate, formatEGP, formatTime12, formatTimeRange } from "@/lib/format";
import { Icon } from "@/components/icons";
import { SimpleHeader } from "@/components/SimpleHeader";
import { DoctorAvatar } from "@/components/DoctorAvatar";

const SPECIALTY_ICONS: Record<string, string> = {
  asnan: "tooth",
  jildia: "sparkles",
  atfal: "baby",
  oyoun: "eye",
  batna: "stethoscope",
  azam: "pulse",
};

interface DayInfo {
  iso: string;
  dow: number;
  weekday: string;
  dayNum: string;
  month: string;
}

interface BookingResult {
  id: number;
  code: string;
  doctorId: number;
  doctorName: string;
  specialty: string;
  branch: string;
  fee: number;
  patientName: string;
  patientPhone: string;
  date: string;
  time: string;
  status: string;
}

function isoOf(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function toMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function firstWorkingDate(doctor: DoctorRow, days: DayInfo[]) {
  const work = doctor.work_days.split(",");
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const endMin = toMin(doctor.end_time);
  for (const d of days) {
    if (!work.includes(String(d.dow))) continue;
    if (d.iso === days[0].iso && nowMin > endMin - 60) continue;
    return d.iso;
  }
  return days[0].iso;
}

const STEPS = [
  { n: 1, label: "اختر الطبيب" },
  { n: 2, label: "اليوم والوقت" },
  { n: 3, label: "بياناتك والتأكيد" },
];

export function BookingWizard({
  doctors,
  specialties,
  initialDoctorId,
  initialSpecialty,
}: {
  doctors: DoctorRow[];
  specialties: SpecialtyRow[];
  initialDoctorId: number | null;
  initialSpecialty: string | null;
}) {
  const [step, setStep] = useState(1);
  const [specialtySlug, setSpecialtySlug] = useState<string | null>(initialSpecialty);
  const [doctorId, setDoctorId] = useState<number | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState<string | null>(null);
  const [slots, setSlots] = useState<string[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsMessage, setSlotsMessage] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState<BookingResult | null>(null);
  const [copied, setCopied] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const days = useMemo<DayInfo[]>(() => {
    const now = new Date();
    const out: DayInfo[] = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      out.push({
        iso: isoOf(d),
        dow: d.getDay(),
        weekday: i === 0 ? "اليوم" : new Intl.DateTimeFormat("ar-EG", { weekday: "short" }).format(d),
        dayNum: new Intl.DateTimeFormat("ar-EG", { day: "numeric" }).format(d),
        month: new Intl.DateTimeFormat("ar-EG", { month: "short" }).format(d),
      });
    }
    return out;
  }, []);

  const selectedDoctor = doctors.find((d) => d.id === doctorId) ?? null;
  const filteredDoctors = specialtySlug ? doctors.filter((d) => d.specialty_slug === specialtySlug) : doctors;

  function scrollTop() {
    if (topRef.current) topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function chooseDoctor(d: DoctorRow) {
    setDoctorId(d.id);
    setTime(null);
    setError(null);
    setDate(firstWorkingDate(d, days));
    setStep(2);
    scrollTop();
  }

  useEffect(() => {
    if (!initialDoctorId) return;
    const d = doctors.find((x) => x.id === initialDoctorId);
    if (d) {
      setDoctorId(d.id);
      setSpecialtySlug(d.specialty_slug);
      setDate(firstWorkingDate(d, days));
      setStep(2);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (step !== 2 || !doctorId || !date) return;
    let cancelled = false;
    setSlotsLoading(true);
    setSlots([]);
    setSlotsMessage(null);
    setTime(null);
    fetch(`/api/availability?doctorId=${doctorId}&date=${date}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setSlots(data.slots ?? []);
        setSlotsMessage(data.message ?? null);
      })
      .catch(() => {
        if (!cancelled) setSlotsMessage("تعذر تحميل الأوقات — تحقق من الاتصال وحاول مجددًا");
      })
      .finally(() => {
        if (!cancelled) setSlotsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [step, doctorId, date]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const cleanName = name.trim().replace(/\s+/g, " ");
    const cleanPhone = phone.trim();
    if (cleanName.length < 3) {
      setError("اكتب اسم المريض كاملًا (ثلاثة أحرف على الأقل)");
      return;
    }
    if (!/^01[0-9]{9}$/.test(cleanPhone)) {
      setError("أدخل رقم موبايل مصري صحيح (11 رقمًا يبدأ بـ 01)");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doctorId, date, time, name: cleanName, phone: cleanPhone, notes }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "تعذر إتمام الحجز — حاول مرة أخرى");
        if (res.status === 409) setStep(2);
        return;
      }
      setBooking(data.booking);
      scrollTop();
    } catch {
      setError("تعذر الاتصال بالخادم — حاول مرة أخرى");
    } finally {
      setSubmitting(false);
    }
  }

  function resetAll() {
    setBooking(null);
    setStep(1);
    setDoctorId(null);
    setDate("");
    setTime(null);
    setName("");
    setPhone("");
    setNotes("");
    setError(null);
    scrollTop();
  }

  async function copyCode() {
    if (!booking) return;
    try {
      await navigator.clipboard.writeText(booking.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard may be blocked in some browsers */
    }
  }

  /* ---------------- SUCCESS ---------------- */
  if (booking) {
    return (
      <div className="min-h-screen bg-surface">
        <SimpleHeader />
        <div ref={topRef} className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8">
          <div className="overflow-hidden rounded-[2rem] border border-line bg-white shadow-2xl shadow-brand-900/10">
            <div className="relative bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 px-6 py-10 text-center text-white sm:px-10">
              <div className="dots-bg pointer-events-none absolute inset-0 opacity-10" />
              <span className="relative mx-auto grid h-20 w-20 place-items-center rounded-full bg-white/15 ring-8 ring-white/10">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-white text-brand-700">
                  <Icon name="check" className="h-8 w-8" strokeWidth={3} />
                </span>
              </span>
              <h1 className="relative mt-5 font-display text-3xl font-extrabold">تم تأكيد حجزك بنجاح!</h1>
              <p className="relative mt-2 text-sm text-brand-100/85">احتفظ برقم الحجز التالي — ستحتاجه للاستعلام أو التعديل.</p>
              <div className="relative mx-auto mt-6 inline-flex items-center gap-3 rounded-2xl bg-white px-5 py-3 text-ink shadow-xl">
                <span className="font-mono text-2xl font-extrabold tracking-[0.15em]" dir="ltr">
                  {booking.code}
                </span>
                <button
                  type="button"
                  onClick={copyCode}
                  className="rounded-xl bg-brand-50 px-3 py-2 text-xs font-bold text-brand-800 transition hover:bg-brand-100"
                >
                  {copied ? "تم النسخ ✓" : "نسخ الرقم"}
                </button>
              </div>
            </div>

            <div className="space-y-5 p-6 sm:p-8">
              <div className="flex items-center gap-4 rounded-2xl bg-surface p-4">
                <DoctorAvatar
                  name={booking.doctorName}
                  color={selectedDoctor?.color ?? "teal"}
                  size="lg"
                />
                <div>
                  <p className="font-display text-lg font-extrabold text-ink">{booking.doctorName}</p>
                  <p className="text-sm font-semibold text-brand-700">{booking.specialty}</p>
                  <p className="mt-0.5 text-xs text-muted">{booking.branch}</p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { icon: "calendar", label: "التاريخ", value: formatArabicDate(booking.date, { withDay: true }) },
                  { icon: "clock", label: "الوقت", value: formatTime12(booking.time) },
                  { icon: "user", label: "المريض", value: booking.patientName },
                  { icon: "wallet", label: "سعر الكشف", value: `${formatEGP(booking.fee)} — يُدفع في العيادة` },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl border border-line px-4 py-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                      <Icon name={item.icon} className="h-4 w-4 text-brand-600" />
                      {item.label}
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-ink">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4 text-sm leading-7 text-brand-900">
                <p className="flex items-start gap-2">
                  <Icon name="info" className="mt-1 h-4 w-4 shrink-0 text-brand-700" />
                  <span>
                    من فضلك احضر قبل الموعد بـ ١٠ دقائق ومعك بطاقة الرقم القومي. للاستعلام عن حالة الحجز في أي وقت استخدم
                    رقم الكود <span className="font-mono font-bold">{booking.code}</span> أو رقم الموبايل{" "}
                    <span dir="ltr" className="font-bold">{booking.patientPhone}</span>.
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href={`/lookup?q=${encodeURIComponent(booking.code)}`}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-700 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-brand-900/20 transition hover:bg-brand-800"
                >
                  <Icon name="search" className="h-4 w-4" />
                  استعلام عن الحجز
                </Link>
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-line bg-white px-5 py-3.5 text-sm font-extrabold text-ink transition hover:border-brand-300 hover:bg-brand-50"
                >
                  <Icon name="plus" className="h-4 w-4 text-brand-600" />
                  حجز موعد آخر
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- WIZARD ---------------- */
  return (
    <div className="min-h-screen bg-surface">
      <SimpleHeader />
      <div ref={topRef} className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 py-10 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-4 py-1.5 text-xs font-bold text-brand-700">
            <Icon name="calendarCheck" className="h-4 w-4" />
            حجز موعد إلكتروني
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-ink sm:text-4xl">احجز موعدك في أقل من دقيقة</h1>
          <p className="mt-3 text-sm leading-7 text-muted">اختر الطبيب والوقت المناسب لك، وسيصدر لك رقم حجز فوري.</p>
        </div>

        {/* Stepper */}
        <ol className="mx-auto mt-9 flex max-w-2xl items-center">
          {STEPS.map((s, i) => {
            const done = step > s.n;
            const active = step === s.n;
            return (
              <li key={s.n} className={`flex items-center ${i < STEPS.length - 1 ? "flex-1" : ""}`}>
                <div className="flex items-center gap-2.5">
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-extrabold transition ${
                      done
                        ? "bg-brand-600 text-white"
                        : active
                        ? "bg-brand-700 text-white shadow-lg shadow-brand-900/25 ring-4 ring-brand-100"
                        : "bg-white text-muted ring-1 ring-line"
                    }`}
                  >
                    {done ? <Icon name="check" className="h-4 w-4" strokeWidth={3} /> : s.n}
                  </span>
                  <span className={`hidden text-sm font-extrabold sm:block ${active || done ? "text-ink" : "text-muted"}`}>{s.label}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <span className={`mx-3 h-px flex-1 ${step > s.n ? "bg-brand-500" : "bg-line"}`} />
                )}
              </li>
            );
          })}
        </ol>

        <div className="mt-9 grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          {/* Main card */}
          <section className="min-w-0 rounded-[2rem] border border-line bg-white p-5 shadow-sm sm:p-8">
            {step === 1 && (
              <div>
                <h2 className="font-display text-2xl font-extrabold text-ink">اختر التخصص والطبيب</h2>
                <p className="mt-1.5 text-sm text-muted">حدد التخصص أولًا (أو اتركه فارغًا لعرض كل الأطباء) ثم اختر الطبيب.</p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSpecialtySlug(null)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                      specialtySlug === null
                        ? "bg-brand-700 text-white shadow-md shadow-brand-900/20"
                        : "border border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50"
                    }`}
                  >
                    <Icon name="grid" className="h-4 w-4" />
                    كل التخصصات
                  </button>
                  {specialties.map((sp) => {
                    const active = specialtySlug === sp.slug;
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => setSpecialtySlug(sp.slug)}
                        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                          active
                            ? "bg-brand-700 text-white shadow-md shadow-brand-900/20"
                            : "border border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50"
                        }`}
                      >
                        <Icon name={SPECIALTY_ICONS[sp.slug] ?? "stethoscope"} className="h-4 w-4" />
                        {sp.name}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {filteredDoctors.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => chooseDoctor(d)}
                      className="group rounded-3xl border border-line bg-white p-5 text-right transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-xl hover:shadow-brand-900/5"
                    >
                      <div className="flex items-center gap-3.5">
                        <DoctorAvatar name={d.name} color={d.color} size="lg" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-lg font-extrabold text-ink">{d.name}</p>
                          <p className="mt-0.5 text-xs font-bold text-brand-700">{d.specialty_name}</p>
                          <p className="mt-1 flex items-center gap-1 text-[11px] font-bold text-amber-600">
                            <Icon name="star" className="h-3.5 w-3.5" />
                            {d.rating}
                            <span className="font-medium text-muted">({d.reviews} تقييم)</span>
                          </p>
                        </div>
                        {d.id === doctorId && (
                          <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-white">
                            <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} />
                          </span>
                        )}
                      </div>
                      <p className="mt-3 line-clamp-1 text-sm text-muted">{d.title}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-muted">
                        <span className="flex items-center gap-1.5">
                          <Icon name="pin" className="h-3.5 w-3.5 text-brand-600" />
                          {d.branch}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Icon name="clock" className="h-3.5 w-3.5 text-brand-600" />
                          {formatTimeRange(d.start_time, d.end_time)}
                        </span>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-line pt-3.5">
                        <span className="text-sm font-extrabold text-ink">
                          {formatEGP(d.fee)} <span className="text-[11px] font-medium text-muted">/ الكشف</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-700 transition group-hover:gap-2.5">
                          اختر هذا الطبيب
                          <Icon name="arrowLeft" className="h-4 w-4" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && selectedDoctor && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-surface p-4">
                  <div className="flex items-center gap-3.5">
                    <DoctorAvatar name={selectedDoctor.name} color={selectedDoctor.color} size="md" />
                    <div>
                      <p className="font-display text-lg font-extrabold text-ink">{selectedDoctor.name}</p>
                      <p className="text-xs font-semibold text-muted">
                        {selectedDoctor.specialty_name} • {selectedDoctor.branch}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setError(null);
                    }}
                    className="rounded-xl border border-line bg-white px-4 py-2 text-xs font-bold text-ink transition hover:border-brand-300 hover:bg-brand-50"
                  >
                    تغيير الطبيب
                  </button>
                </div>

                <h2 className="mt-6 font-display text-xl font-extrabold text-ink">اختر اليوم</h2>
                <div className="no-scrollbar -mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-2">
                  {days.map((d) => {
                    const works = selectedDoctor.work_days.split(",").includes(String(d.dow));
                    const active = date === d.iso;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        disabled={!works}
                        onClick={() => setDate(d.iso)}
                        className={`flex min-w-[78px] flex-col items-center gap-0.5 rounded-2xl border px-3 py-3 text-center transition ${
                          active
                            ? "border-brand-700 bg-brand-700 text-white shadow-lg shadow-brand-900/20"
                            : works
                            ? "border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50"
                            : "cursor-not-allowed border-line/60 bg-surface text-muted/40"
                        }`}
                      >
                        <span className="text-[11px] font-bold">{d.weekday}</span>
                        <span className="font-display text-2xl font-extrabold leading-tight">{d.dayNum}</span>
                        <span className="text-[10px] font-semibold opacity-70">{d.month}</span>
                      </button>
                    );
                  })}
                </div>

                <h2 className="mt-6 font-display text-xl font-extrabold text-ink">اختر الوقت المناسب</h2>
                <div className="mt-3 min-h-[120px]">
                  {slotsLoading ? (
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="h-12 animate-pulse rounded-xl bg-surface" />
                      ))}
                    </div>
                  ) : slots.length > 0 ? (
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {slots.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setTime(s)}
                          className={`rounded-xl border px-2 py-3 text-sm font-bold transition ${
                            time === s
                              ? "border-brand-700 bg-brand-700 text-white shadow-lg shadow-brand-900/20"
                              : "border-line bg-white text-ink hover:border-brand-400 hover:bg-brand-50"
                          }`}
                        >
                          {formatTime12(s)}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line bg-surface px-4 py-8 text-center">
                      <Icon name="calendarX" className="h-7 w-7 text-muted/60" />
                      <p className="text-sm font-semibold text-muted">{slotsMessage ?? "لا توجد أوقات متاحة في هذا اليوم — جرّب يومًا آخر"}</p>
                    </div>
                  )}
                </div>

                <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-line bg-white px-5 py-3 text-sm font-bold text-ink transition hover:bg-surface"
                  >
                    <Icon name="arrowRight" className="h-4 w-4" />
                    رجوع
                  </button>
                  <button
                    type="button"
                    disabled={!time}
                    onClick={() => {
                      setStep(3);
                      scrollTop();
                    }}
                    className="inline-flex items-center gap-2 rounded-2xl bg-brand-700 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-brand-900/20 transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
                  >
                    متابعة لبيانات المريض
                    <Icon name="arrowLeft" className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && selectedDoctor && time && (
              <form onSubmit={submit}>
                <h2 className="font-display text-2xl font-extrabold text-ink">بيانات المريض</h2>
                <p className="mt-1.5 text-sm text-muted">اكتب بياناتك كما ستذكرها في الاستقبال — التأكيد فوري.</p>

                <div className="mt-5 inline-flex flex-wrap items-center gap-2 rounded-2xl bg-brand-50 px-4 py-2.5 text-xs font-bold text-brand-900 ring-1 ring-brand-100">
                  <span>{selectedDoctor.name}</span>
                  <span className="text-brand-300">•</span>
                  <span>{formatArabicDate(date, { withDay: true })}</span>
                  <span className="text-brand-300">•</span>
                  <span>{formatTime12(time)}</span>
                </div>

                <div className="mt-6 space-y-5">
                  <div>
                    <label htmlFor="patient-name" className="mb-1.5 block text-sm font-extrabold text-ink">
                      اسم المريض بالكامل
                    </label>
                    <input
                      id="patient-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="مثال: محمد أحمد عبد الله"
                      autoComplete="name"
                      className="w-full rounded-2xl border border-line bg-white px-4 py-3.5 text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-muted/60 focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="patient-phone" className="mb-1.5 block text-sm font-extrabold text-ink">
                      رقم الموبايل
                    </label>
                    <input
                      id="patient-phone"
                      type="tel"
                      inputMode="numeric"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, "").slice(0, 11))}
                      placeholder="01xxxxxxxxx"
                      autoComplete="tel"
                      className="w-full rounded-2xl border border-line bg-white px-4 py-3.5 text-right text-sm font-semibold tracking-wider text-ink outline-none transition placeholder:font-normal placeholder:tracking-normal placeholder:text-muted/60 focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                    />
                    <p className="mt-1.5 text-xs text-muted">سيُستخدم للاستعلام عن الحجز ولا يظهر لأي طرف آخر.</p>
                  </div>
                  <div>
                    <label htmlFor="patient-notes" className="mb-1.5 block text-sm font-extrabold text-ink">
                      ملاحظات للطبيب <span className="font-medium text-muted">(اختياري)</span>
                    </label>
                    <textarea
                      id="patient-notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                      maxLength={280}
                      placeholder="مثال: ألم في الضرس الأيمن العلوي منذ يومين"
                      className="w-full resize-none rounded-2xl border border-line bg-white px-4 py-3.5 text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-muted/60 focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                    />
                  </div>
                </div>

                {error && (
                  <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm font-semibold text-rose-700">
                    <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
                    {error}
                  </div>
                )}

                <div className="mt-7 flex items-center justify-between gap-3 border-t border-line pt-5">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(2);
                      setError(null);
                    }}
                    className="inline-flex items-center gap-2 rounded-2xl border border-line bg-white px-5 py-3 text-sm font-bold text-ink transition hover:bg-surface"
                  >
                    <Icon name="arrowRight" className="h-4 w-4" />
                    رجوع
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-2xl bg-brand-700 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-brand-900/20 transition hover:bg-brand-800 disabled:cursor-wait disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                        جارٍ تأكيد الحجز…
                      </>
                    ) : (
                      <>
                        <Icon name="checkCircle" className="h-4 w-4" />
                        تأكيد الحجز
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Summary sidebar */}
          <aside className="min-w-0 space-y-4 lg:sticky lg:top-24">
            <div className="rounded-[2rem] border border-line bg-white p-6 shadow-sm">
              <h3 className="font-display text-lg font-extrabold text-ink">ملخص الحجز</h3>

              {selectedDoctor ? (
                <div className="mt-4 flex items-center gap-3 rounded-2xl bg-surface p-3.5">
                  <DoctorAvatar name={selectedDoctor.name} color={selectedDoctor.color} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-ink">{selectedDoctor.name}</p>
                    <p className="truncate text-xs font-semibold text-brand-700">{selectedDoctor.specialty_name}</p>
                    <p className="mt-0.5 truncate text-[11px] text-muted">{selectedDoctor.branch}</p>
                  </div>
                </div>
              ) : (
                <p className="mt-4 rounded-2xl border border-dashed border-line bg-surface px-4 py-5 text-center text-xs font-semibold text-muted">
                  لم تختر طبيبًا بعد
                </p>
              )}

              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="flex items-center gap-2 text-muted">
                    <Icon name="calendar" className="h-4 w-4 text-brand-600" />
                    التاريخ
                  </dt>
                  <dd className="font-bold text-ink">{date ? formatArabicDate(date, { withDay: true }) : "—"}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="flex items-center gap-2 text-muted">
                    <Icon name="clock" className="h-4 w-4 text-brand-600" />
                    الوقت
                  </dt>
                  <dd className="font-bold text-ink">{time ? formatTime12(time) : "—"}</dd>
                </div>
                <div className="flex items-center justify-between border-t border-line pt-3">
                  <dt className="flex items-center gap-2 font-bold text-ink">
                    <Icon name="wallet" className="h-4 w-4 text-brand-600" />
                    سعر الكشف
                  </dt>
                  <dd className="font-display text-lg font-extrabold text-brand-800">
                    {selectedDoctor ? formatEGP(selectedDoctor.fee) : "—"}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 rounded-2xl bg-brand-50 px-4 py-3 text-xs leading-6 text-brand-900 ring-1 ring-brand-100">
                <span className="font-extrabold">الدفع في العيادة:</span> لا يُطلب منك أي دفع إلكتروني الآن — ادفع رسوم
                الكشف عند الحضور.
              </div>
            </div>

            <div className="rounded-[2rem] border border-line bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-ink">
                <Icon name="info" className="h-5 w-5 text-brand-600" />
                هل تحتاج مساعدة؟
              </h3>
              <p className="mt-2 text-xs leading-6 text-muted">
                لو واجهت أي مشكلة في الحجز اتصل بالاستقبال وسنساعدك في حجز موعدك يدويًا.
              </p>
              <a href="tel:+201000000000" className="mt-3 inline-flex items-center gap-2 text-sm font-extrabold text-brand-700" dir="ltr">
                <Icon name="phone" className="h-4 w-4" />
                +20 100 000 0000
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
