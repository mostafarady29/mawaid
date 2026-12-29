import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getDashboardStats, listDoctors, listSpecialties } from "@/lib/data";
import { formatEGP, formatTimeRange } from "@/lib/format";
import { Icon } from "@/components/icons";
import { DoctorAvatar } from "@/components/DoctorAvatar";
import { AddDoctorForm, DoctorToggle } from "@/components/dashboard/DoctorAdmin";

export const dynamic = "force-dynamic";

export default async function DoctorsPage() {
  const session = await getSession();
  if (!session) return null;

  if (session.role !== "admin") {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-line bg-white p-10 text-center shadow-sm">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-surface text-muted/70">
          <Icon name="lock" className="h-8 w-8" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-extrabold text-ink">هذه الصفحة لمدير النظام فقط</h1>
        <p className="mt-2 text-sm leading-7 text-muted">
          إضافة الأطباء وإيقافهم متاح لحساب «مدير النظام». يمكنك إدارة المواعيد من صفحة المواعيد.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-brand-700 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-brand-900/20 transition hover:bg-brand-800"
        >
          <Icon name="arrowRight" className="h-4 w-4" />
          العودة لنظرة عامة
        </Link>
      </div>
    );
  }

  const doctors = listDoctors({ includeInactive: true });
  const specialties = listSpecialties();
  const stats = getDashboardStats();
  const loadByDoctor = new Map(stats.doctorsToday.map((d) => [d.id, d.total]));
  const activeCount = doctors.filter((d) => d.active).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold text-brand-600">الإعدادات</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-ink">الأطباء</h1>
          <p className="mt-1.5 text-sm font-medium text-muted">
            {activeCount} طبيبًا نشطًا من إجمالي {doctors.length} — الطبيب الموقوف لا يظهر في صفحة الحجز العامة.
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

      <div className="grid items-start gap-6 xl:grid-cols-[1.6fr_1fr]">
        {/* Doctors list */}
        <section className="min-w-0 overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <h2 className="font-display text-lg font-extrabold text-ink">قائمة الأطباء</h2>
            <span className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-extrabold text-muted">{doctors.length} أطباء</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-right text-sm">
              <thead>
                <tr className="bg-surface/60 text-[11px] font-extrabold text-muted">
                  <th className="px-6 py-3.5 font-extrabold">الطبيب</th>
                  <th className="px-3 py-3.5 font-extrabold">الفرع</th>
                  <th className="px-3 py-3.5 font-extrabold">مواعيد العمل</th>
                  <th className="px-3 py-3.5 font-extrabold">الكشف</th>
                  <th className="px-3 py-3.5 font-extrabold">حالة الطبيب</th>
                  <th className="px-6 py-3.5 font-extrabold">إجراء</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((d) => (
                  <tr key={d.id} className={`border-t border-line/80 transition hover:bg-surface/60 ${d.active ? "" : "opacity-60"}`}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <DoctorAvatar name={d.name} color={d.color} size="md" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-ink">{d.name}</p>
                          <p className="truncate text-[11px] text-muted">{d.title}</p>
                          <p className="mt-0.5 text-[11px] font-bold text-brand-700">
                            {d.specialty_name} • ⭐ {d.rating}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-xs font-semibold text-muted">{d.branch}</td>
                    <td className="whitespace-nowrap px-3 py-4">
                      <p className="text-xs font-bold text-ink">{formatTimeRange(d.start_time, d.end_time)}</p>
                      <p className="mt-0.5 text-[11px] text-muted">اليوم: {loadByDoctor.get(d.id) ?? 0} مواعيد</p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-xs font-extrabold text-ink">{formatEGP(d.fee)}</td>
                    <td className="whitespace-nowrap px-3 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold ring-1 ring-inset ${
                          d.active ? "bg-brand-50 text-brand-700 ring-brand-200" : "bg-slate-100 text-slate-600 ring-slate-200"
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${d.active ? "bg-brand-500" : "bg-slate-400"}`} />
                        {d.active ? "نشط" : "موقوف"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <DoctorToggle id={d.id} active={Boolean(d.active)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Add doctor */}
        <section className="min-w-0 rounded-3xl border border-line bg-white p-6 shadow-sm xl:sticky xl:top-8">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
              <Icon name="plus" className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-extrabold text-ink">إضافة طبيب جديد</h2>
              <p className="text-xs text-muted">يظهر مباشرة في صفحة الحجز بعد الإضافة</p>
            </div>
          </div>
          <div className="mt-6">
            <AddDoctorForm specialties={specialties.map((s) => ({ id: s.id, name: s.name }))} />
          </div>
        </section>
      </div>
    </div>
  );
}
