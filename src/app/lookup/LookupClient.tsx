"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { SimpleHeader } from "@/components/SimpleHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { DoctorAvatar } from "@/components/DoctorAvatar";
import { formatArabicDate, formatEGP, formatTime12, type AppointmentStatus } from "@/lib/format";

interface BookingItem {
  id: number;
  code: string;
  doctor_name: string;
  specialty_name: string;
  branch: string;
  color: string;
  patient_name: string;
  patient_phone: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  fee: number;
}

export function LookupClient({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  const runSearch = useCallback(async (q: string) => {
    const clean = q.trim();
    if (clean.length < 5) {
      setMessage("أدخل رقم الحجز (مثل MW-48210) أو رقم الموبايل كاملًا (11 رقمًا)");
      setBookings([]);
      setSearched(true);
      return;
    }
    setLoading(true);
    setMessage(null);
    setSearched(true);
    try {
      const res = await fetch(`/api/bookings?q=${encodeURIComponent(clean)}`);
      const data = await res.json();
      setBookings(data.bookings ?? []);
      setMessage(data.message ?? null);
    } catch {
      setBookings([]);
      setMessage("تعذر الاتصال بالخادم — حاول مرة أخرى");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialQuery.trim().length >= 5) void runSearch(initialQuery);
  }, [initialQuery, runSearch]);

  return (
    <div className="min-h-screen bg-surface">
      <SimpleHeader />
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-72 bg-gradient-to-b from-brand-100/70 to-transparent" />
        <div className="dots-bg pointer-events-none absolute inset-x-0 top-0 -z-0 h-56 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]" />

        <div className="relative mx-auto w-full max-w-3xl px-5 py-12 sm:px-8">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-4 py-1.5 text-xs font-bold text-brand-700">
              <Icon name="search" className="h-4 w-4" />
              استعلام ذاتي
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold text-ink sm:text-4xl">استعلام عن حالة حجزك</h1>
            <p className="mt-3 text-sm leading-7 text-muted">
              أدخل رقم الحجز الذي ظهر لك بعد التأكيد، أو رقم الموبايل الذي استخدمته أثناء الحجز.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runSearch(query);
            }}
            className="mt-8 flex flex-col gap-2.5 rounded-[1.75rem] border border-line bg-white p-3 shadow-xl shadow-brand-900/5 sm:flex-row"
          >
            <div className="relative flex-1">
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted/60">
                <Icon name="search" className="h-5 w-5" />
              </span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="رقم الحجز (MW-48210) أو رقم الموبايل"
                className="w-full rounded-2xl border border-transparent bg-surface py-3.5 pr-12 pl-4 text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-muted/60 focus:border-brand-400 focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-700 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-brand-900/20 transition hover:bg-brand-800 disabled:opacity-60"
            >
              {loading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : (
                <Icon name="search" className="h-4 w-4" />
              )}
              استعلام
            </button>
          </form>

          {message && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm font-semibold text-amber-800">
              <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
              {message}
            </div>
          )}

          {!searched && (
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-line bg-white p-5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  <Icon name="clipboard" className="h-5 w-5" />
                </span>
                <h3 className="mt-3 font-display text-base font-extrabold text-ink">برقم الحجز</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted">
                  الرقم الظاهر في شاشة التأكيد ويبدأ بالحروف <span className="font-mono font-bold">MW-</span> متبوعًا بخمسة أرقام.
                </p>
              </div>
              <div className="rounded-3xl border border-line bg-white p-5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-sand-50 text-amber-600">
                  <Icon name="phone" className="h-5 w-5" />
                </span>
                <h3 className="mt-3 font-display text-base font-extrabold text-ink">برقم الموبايل</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted">
                  اكتب الرقم المكوّن من 11 رقمًا كما أدخلته عند الحجز لعرض كل المواعيد المسجلة عليه.
                </p>
              </div>
            </div>
          )}

          {loading && (
            <div className="mt-6 space-y-4">
              {[0, 1].map((i) => (
                <div key={i} className="h-36 animate-pulse rounded-3xl border border-line bg-white" />
              ))}
            </div>
          )}

          {!loading && searched && bookings.length > 0 && (
            <div className="mt-6 space-y-4">
              <p className="text-sm font-bold text-muted">
                عثرنا على {bookings.length} {bookings.length === 1 ? "حجز" : "حجوزات"}
              </p>
              {bookings.map((b) => (
                <article key={b.id} className="rounded-[1.75rem] border border-line bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="rounded-xl bg-ink px-3 py-1.5 font-mono text-sm font-bold tracking-wider text-white" dir="ltr">
                        {b.code}
                      </span>
                      <StatusBadge status={b.status} />
                    </div>
                    <p className="text-xs font-semibold text-muted">المريض: {b.patient_name}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl bg-surface p-4">
                    <DoctorAvatar name={b.doctor_name} color={b.color} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-base font-extrabold text-ink">{b.doctor_name}</p>
                      <p className="text-xs font-semibold text-brand-700">
                        {b.specialty_name} • {b.branch}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-muted">الموعد</p>
                      <p className="text-sm font-extrabold text-ink">
                        {formatArabicDate(b.date, { withDay: true })} — {formatTime12(b.time)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-muted">
                    <span className="flex items-center gap-1.5">
                      <Icon name="wallet" className="h-4 w-4 text-brand-600" />
                      سعر الكشف: <span className="text-ink">{formatEGP(b.fee)}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Icon name="info" className="h-4 w-4 text-brand-600" />
                      {b.status === "pending"
                        ? "حجزك بانتظار تأكيد الاستقبال — سيتم التواصل معك."
                        : b.status === "confirmed"
                        ? "حجزك مؤكد — احضر قبل الموعد بـ ١٠ دقائق."
                        : b.status === "completed"
                        ? "تم حضور الموعد بنجاح."
                        : "تم إلغاء هذا الموعد — يمكنك حجز موعد جديد."}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}

          {!loading && searched && bookings.length === 0 && !message && (
            <div className="mt-6 rounded-[1.75rem] border border-dashed border-line bg-white px-6 py-12 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-surface text-muted/60">
                <Icon name="search" className="h-7 w-7" />
              </span>
              <h3 className="mt-4 font-display text-lg font-extrabold text-ink">لا توجد حجوزات مطابقة</h3>
              <p className="mt-1.5 text-sm text-muted">تأكد من كتابة رقم الحجز أو رقم الموبايل بشكل صحيح، أو احجز موعدًا جديدًا.</p>
              <a
                href="/book"
                className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-brand-700 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-brand-900/20 transition hover:bg-brand-800"
              >
                حجز موعد جديد
                <Icon name="arrowLeft" className="h-4 w-4" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
