import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getDashboardStats, listAppointments } from "@/lib/data";
import { formatArabicDate, formatEGP, formatTime12 } from "@/lib/format";
import { Icon } from "@/components/icons";
import { DoctorAvatar } from "@/components/DoctorAvatar";
import { StatusBadge } from "@/components/StatusBadge";
import { AppointmentActions } from "@/components/dashboard/AppointmentActions";

export const dynamic = "force-dynamic";

export default async function DashboardHome() {
  const session = await getSession();
  if (!session) return null;

  const doctorId = session.role === "doctor" ? session.doctorId : null;
  const stats = getDashboardStats(doctorId);
  const todays = listAppointments({ date: stats.today, doctorId, limit: 10 });
  const maxWeek = Math.max(...stats.week.map((w) => w.total), 1);
  const maxSpec = Math.max(...stats.topSpecialties.map((s) => s.count), 1);
  const maxDoc = Math.max(...stats.doctorsToday.map((d) => d.total), 1);
  const isDoctor = session.role === "doctor";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold text-brand-600">لوحة التحكم</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-ink">نظرة عامة</h1>
          <p className="mt-1.5 text-sm font-medium text-muted">
            أهلًا {session.name} — {formatArabicDate(stats.today, { withDay: true })}
            {isDoctor ? " • تظهر مواعيدك فقط" : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/book"
            target="_blank"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-extrabold text-ink transition hover:border-brand-300 hover:bg-brand-50"
          >
            <Icon name="plus" className="h-4 w-4 text-brand-600" />
            فتح صفحة الحجز
          </Link>
          <Link
            href="/dashboard/appointments"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-brand-900/15 transition hover:bg-brand-800"
          >
            <Icon name="calendar" className="h-4 w-4" />
            إدارة المواعيد
          </Link>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 p-6 text-white shadow-xl shadow-brand-900/15">
          <div className="dots-bg pointer-events-none absolute inset-0 opacity-10" />
          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-xs font-bold text-brand-100/80">مواعيد اليوم</p>
              <p className="mt-2 font-display text-4xl font-extrabold">{stats.todayTotal}</p>
            </div>
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-white ring-1 ring-white/15">
              <Icon name="calendarCheck" className="h-5 w-5" />
            </span>
          </div>
          <p className="relative mt-4 text-xs font-semibold text-brand-100/80">
            مكتملة {stats.counts.completed} • ملغية {stats.counts.cancelled}
          </p>
        </div>

        {[
          {
            label: "حجوزات مؤكدة",
            value: String(stats.counts.confirmed),
            hint: "جاهزة لاستقبال المرضى",
            icon: "checkCircle",
            tile: "bg-brand-50 text-brand-700 ring-brand-100",
          },
          {
            label: "بانتظار التأكيد",
            value: String(stats.counts.pending),
            hint: "تحتاج متابعة من الاستقبال",
            icon: "bell",
            tile: "bg-amber-50 text-amber-600 ring-amber-100",
          },
          {
            label: "الإيراد المتوقع اليوم",
            value: formatEGP(stats.expectedRevenue),
            hint: "من المواعيد غير الملغية",
            icon: "wallet",
            tile: "bg-sky-50 text-sky-600 ring-sky-100",
          },
        ].map((k) => (
          <div key={k.label} className="rounded-3xl border border-line bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-muted">{k.label}</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-ink">{k.value}</p>
              </div>
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ring-1 ${k.tile}`}>
                <Icon name={k.icon} className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-4 text-xs font-medium text-muted">{k.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[1.65fr_1fr]">
        {/* Left column */}
        <div className="min-w-0 space-y-6">
          {/* Week chart */}
          <section className="rounded-3xl border border-line bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-extrabold text-ink">حجوزات آخر ٧ أيام</h2>
                <p className="mt-0.5 text-xs font-medium text-muted">إجمالي الحجوزات مقابل المواعيد المكتملة</p>
              </div>
              <div className="flex items-center gap-4 text-[11px] font-bold text-muted">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-brand-200" />
                  الإجمالي
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-brand-600" />
                  مكتمل
                </span>
              </div>
            </div>

            <div className="mt-6 flex h-52 items-end justify-between gap-3 sm:gap-5">
              {stats.week.map((w) => (
                <div key={w.iso} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[11px] font-extrabold text-ink">{w.total}</span>
                  <div className="flex h-36 w-full items-end justify-center gap-1.5">
                    <div
                      className="w-1/2 max-w-[26px] rounded-t-lg bg-brand-200 transition-all"
                      style={{ height: `${Math.max(6, Math.round((w.total / maxWeek) * 100))}%` }}
                      title={`الإجمالي: ${w.total}`}
                    />
                    <div
                      className="w-1/2 max-w-[26px] rounded-t-lg bg-brand-600 transition-all"
                      style={{ height: `${Math.max(4, Math.round((w.completed / maxWeek) * 100))}%` }}
                      title={`مكتمل: ${w.completed}`}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-muted">{w.label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Today's appointments */}
          <section className="rounded-3xl border border-line bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-5">
              <div>
                <h2 className="font-display text-lg font-extrabold text-ink">مواعيد اليوم</h2>
                <p className="mt-0.5 text-xs font-medium text-muted">أحدث {todays.length} موعدًا — يمكنك تحديث الحالة مباشرة</p>
              </div>
              <Link href="/dashboard/appointments" className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-700 transition hover:gap-2.5">
                عرض الكل
                <Icon name="arrowLeft" className="h-4 w-4" />
              </Link>
            </div>

            {todays.length === 0 ? (
              <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-surface text-muted/60">
                  <Icon name="calendarX" className="h-7 w-7" />
                </span>
                <p className="text-sm font-bold text-ink">لا توجد مواعيد اليوم</p>
                <p className="text-xs text-muted">أول حجز جديد سيظهر هنا فورًا.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-right text-sm">
                  <thead>
                    <tr className="text-[11px] font-extrabold text-muted">
                      <th className="px-6 py-3 font-extrabold">الوقت</th>
                      <th className="px-3 py-3 font-extrabold">المريض</th>
                      {!isDoctor && <th className="px-3 py-3 font-extrabold">الطبيب</th>}
                      <th className="px-3 py-3 font-extrabold">الحالة</th>
                      <th className="px-6 py-3 font-extrabold">إجراء</th>
                    </tr>
                  </thead>
                  <tbody>
                    {todays.map((a) => (
                      <tr key={a.id} className="border-t border-line/80 transition hover:bg-surface/60">
                        <td className="whitespace-nowrap px-6 py-3.5">
                          <span className="inline-flex rounded-lg bg-surface px-2.5 py-1 text-xs font-extrabold text-ink">
                            {formatTime12(a.time)}
                          </span>
                        </td>
                        <td className="px-3 py-3.5">
                          <p className="font-bold text-ink">{a.patient_name}</p>
                          <p className="mt-0.5 font-mono text-[11px] text-muted" dir="ltr">
                            {a.code} • {a.patient_phone}
                          </p>
                        </td>
                        {!isDoctor && (
                          <td className="px-3 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <DoctorAvatar name={a.doctor_name} color={a.color} size="sm" />
                              <div className="min-w-0">
                                <p className="truncate text-xs font-extrabold text-ink">{a.doctor_name}</p>
                                <p className="truncate text-[11px] text-muted">{a.specialty_name}</p>
                              </div>
                            </div>
                          </td>
                        )}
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

        {/* Right column */}
        <div className="min-w-0 space-y-6">
          {!isDoctor && (
            <section className="rounded-3xl border border-line bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-extrabold text-ink">أطباء اليوم</h2>
                <span className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-extrabold text-muted">{stats.doctorsToday.length} أطباء</span>
              </div>
              <div className="mt-5 space-y-4">
                {stats.doctorsToday.map((d) => (
                  <div key={d.id} className="flex items-center gap-3">
                    <DoctorAvatar name={d.name} color={d.color} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-extrabold text-ink">{d.name}</p>
                        <p className="shrink-0 text-[11px] font-bold text-muted">
                          {d.total} {d.total === 1 ? "موعد" : "مواعيد"}
                        </p>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface">
                        <div
                          className="h-full rounded-full bg-gradient-to-l from-brand-500 to-brand-700"
                          style={{ width: `${Math.max(6, Math.round((d.total / maxDoc) * 100))}%` }}
                        />
                      </div>
                      <p className="mt-1 text-[10px] font-semibold text-muted">{d.specialty} • مكتمل {d.completed}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="rounded-3xl border border-line bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-ink">الأكثر طلبًا</h2>
              <span className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-extrabold text-muted">آخر ٣٠ يومًا</span>
            </div>
            {stats.topSpecialties.length === 0 ? (
              <p className="mt-4 text-xs text-muted">لا توجد بيانات كافية بعد.</p>
            ) : (
              <div className="mt-5 space-y-4">
                {stats.topSpecialties.map((s, i) => (
                  <div key={s.name}>
                    <div className="flex items-center justify-between text-xs">
                      <p className="font-extrabold text-ink">
                        <span className="ml-1.5 text-[10px] font-bold text-muted">{i + 1}.</span>
                        {s.name}
                      </p>
                      <p className="font-bold text-muted">{s.count} حجزًا</p>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface">
                      <div
                        className={`h-full rounded-full ${i === 0 ? "bg-brand-700" : "bg-brand-300"}`}
                        style={{ width: `${Math.max(8, Math.round((s.count / maxSpec) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sand-100 via-sand-50 to-white p-6 ring-1 ring-sand-200">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-amber-600 shadow-sm ring-1 ring-sand-200">
              <Icon name="info" className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-display text-base font-extrabold text-ink">حساب تجريبي للعرض</h3>
            <p className="mt-1.5 text-xs leading-6 text-muted">
              هذه نسخة تجريبية تعرض كل صلاحيات النظام: الحجز العام، لوحة الفريق، وإدارة الأطباء. جرّب تسجيل الدخول بحساب
              «الاستقبال» أو «الطبيب» لمشاهدة اختلاف الصلاحيات.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
