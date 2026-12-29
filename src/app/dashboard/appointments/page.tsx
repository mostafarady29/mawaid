import Link from "next/link";
import { getSession } from "@/lib/auth";
import { listAppointments, listDoctors } from "@/lib/data";
import { formatArabicDate, formatTime12 } from "@/lib/format";
import { Icon } from "@/components/icons";
import { DoctorAvatar } from "@/components/DoctorAvatar";
import { StatusBadge } from "@/components/StatusBadge";
import { AppointmentActions } from "@/components/dashboard/AppointmentActions";

export const dynamic = "force-dynamic";

const STATUS_OPTIONS = [
  { value: "all", label: "كل الحالات" },
  { value: "pending", label: "بانتظار التأكيد" },
  { value: "confirmed", label: "مؤكد" },
  { value: "completed", label: "تم الحضور" },
  { value: "cancelled", label: "ملغي" },
];

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; doctor?: string; date?: string }>;
}) {
  const sp = await searchParams;
  const session = await getSession();
  if (!session) return null;

  const isDoctor = session.role === "doctor";
  const q = (sp.q ?? "").trim();
  const status = STATUS_OPTIONS.some((o) => o.value === sp.status) ? (sp.status as string) : "all";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(sp.date ?? "") ? (sp.date as string) : "";
  const doctorParam = Number(sp.doctor);
  const doctorId = isDoctor ? session.doctorId : Number.isInteger(doctorParam) && doctorParam > 0 ? doctorParam : null;

  const doctors = listDoctors({ includeInactive: true });
  const rows = listAppointments({ q: q || undefined, status, doctorId, date: date || undefined, limit: 100, order: "desc" });
  const hasFilters = Boolean(q || date || status !== "all" || (!isDoctor && doctorId));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold text-brand-600">إدارة اليوم</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-ink">المواعيد</h1>
          <p className="mt-1.5 text-sm font-medium text-muted">
            ابحث وصفِّ المواعيد حسب الحالة أو الطبيب أو التاريخ، وحدّث حالة أي موعد بضغطة واحدة.
            {isDoctor ? " (تظهر مواعيدك فقط)" : ""}
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-extrabold text-ink transition hover:border-brand-300 hover:bg-brand-50"
        >
          <Icon name="home" className="h-4 w-4 text-brand-600" />
          نظرة عامة
        </Link>
      </div>

      {/* Filters */}
      <form
        method="GET"
        action="/dashboard/appointments"
        className="grid gap-3 rounded-3xl border border-line bg-white p-5 shadow-sm md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr_auto]"
      >
        <div className="relative">
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted/60">
            <Icon name="search" className="h-4 w-4" />
          </span>
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="ابحث بالاسم، الموبايل، الكود أو الطبيب…"
            className="w-full rounded-xl border border-line bg-surface py-3 pr-10 pl-3 text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-muted/60 focus:border-brand-400 focus:bg-white"
          />
        </div>
        <select
          name="status"
          defaultValue={status}
          className="w-full rounded-xl border border-line bg-surface px-3 py-3 text-sm font-semibold text-ink outline-none transition focus:border-brand-400 focus:bg-white"
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        {!isDoctor ? (
          <select
            name="doctor"
            defaultValue={doctorId ? String(doctorId) : ""}
            className="w-full rounded-xl border border-line bg-surface px-3 py-3 text-sm font-semibold text-ink outline-none transition focus:border-brand-400 focus:bg-white"
          >
            <option value="">كل الأطباء</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        ) : (
          <div className="hidden xl:block" />
        )}
        <input
          type="date"
          name="date"
          defaultValue={date}
          className="w-full rounded-xl border border-line bg-surface px-3 py-3 text-sm font-semibold text-ink outline-none transition focus:border-brand-400 focus:bg-white"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-brand-900/15 transition hover:bg-brand-800"
          >
            <Icon name="filter" className="h-4 w-4" />
            تطبيق
          </button>
          {hasFilters && (
            <Link
              href="/dashboard/appointments"
              className="inline-flex items-center justify-center rounded-xl border border-line bg-white px-4 py-3 text-sm font-extrabold text-muted transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              title="مسح الفلاتر"
            >
              <Icon name="x" className="h-4 w-4" />
            </Link>
          )}
        </div>
      </form>

      {/* Results */}
      <section className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-6 py-4">
          <p className="text-sm font-extrabold text-ink">
            النتائج <span className="mx-1 rounded-full bg-surface px-2.5 py-0.5 text-xs text-muted">{rows.length}</span>
          </p>
          <p className="text-xs font-medium text-muted">مرتبة من الأحدث إلى الأقدم — الحد الأقصى ١٠٠ نتيجة</p>
        </div>

        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-surface text-muted/60">
              <Icon name="search" className="h-7 w-7" />
            </span>
            <p className="text-sm font-bold text-ink">لا توجد مواعيد مطابقة للبحث</p>
            <p className="text-xs text-muted">جرّب تعديل الفلاتر أو مسحها لعرض كل المواعيد.</p>
            {hasFilters && (
              <Link href="/dashboard/appointments" className="mt-1 text-xs font-extrabold text-brand-700 hover:underline">
                مسح كل الفلاتر
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-right text-sm">
              <thead>
                <tr className="bg-surface/60 text-[11px] font-extrabold text-muted">
                  <th className="px-6 py-3.5 font-extrabold">المريض</th>
                  <th className="px-3 py-3.5 font-extrabold">كود الحجز</th>
                  <th className="px-3 py-3.5 font-extrabold">الطبيب</th>
                  <th className="px-3 py-3.5 font-extrabold">الموعد</th>
                  <th className="px-3 py-3.5 font-extrabold">الحالة</th>
                  <th className="px-6 py-3.5 font-extrabold">إجراء</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id} className="border-t border-line/80 transition hover:bg-surface/60">
                    <td className="px-6 py-3.5">
                      <p className="font-bold text-ink">{a.patient_name}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-muted" dir="ltr">
                        {a.patient_phone}
                      </p>
                      {a.notes && <p className="mt-1 max-w-[220px] truncate text-[11px] text-muted">📝 {a.notes}</p>}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5">
                      <span className="rounded-lg bg-ink px-2 py-1 font-mono text-[11px] font-bold tracking-wide text-white" dir="ltr">
                        {a.code}
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <DoctorAvatar name={a.doctor_name} color={a.color} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-extrabold text-ink">{a.doctor_name}</p>
                          <p className="truncate text-[11px] text-muted">{a.specialty_name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5">
                      <p className="text-xs font-extrabold text-ink">{formatArabicDate(a.date, { withDay: true })}</p>
                      <p className="mt-0.5 text-[11px] font-semibold text-muted">{formatTime12(a.time)}</p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5">
                      <AppointmentActions id={a.id} status={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
