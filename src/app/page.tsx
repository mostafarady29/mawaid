import Link from "next/link";
import { getDashboardStats, listDoctors, listSpecialties, todayISO } from "@/lib/data";
import { formatArabicDate, formatEGP, formatTime12, formatTimeRange } from "@/lib/format";
import { toISODate } from "@/lib/slots";
import { Icon } from "@/components/icons";
import { SiteHeader } from "@/components/SiteHeader";
import { Logo } from "@/components/Logo";
import { DoctorAvatar } from "@/components/DoctorAvatar";

export const dynamic = "force-dynamic";

const SPECIALTY_ICONS: Record<string, string> = {
  asnan: "tooth",
  jildia: "sparkles",
  atfal: "baby",
  oyoun: "eye",
  batna: "stethoscope",
  azam: "pulse",
};

const FEATURES = [
  {
    icon: "clock",
    title: "حجز أونلاين على مدار الساعة",
    text: "المريض يختار التخصص والطبيب والوقت المناسب في أقل من دقيقة، دون انتظار على الهاتف أو رسائل واتساب.",
  },
  {
    icon: "calendarCheck",
    title: "أوقات متاحة تُحسب لحظيًا",
    text: "المنصة تعرض الأوقات الفعلية فقط وفق مواعيد عمل الطبيب والحجوزات القائمة، فلا حجوزات مزدوجة ولا تعارض.",
  },
  {
    icon: "grid",
    title: "لوحة تحكم لفريق العيادة",
    text: "نظرة شاملة على مواعيد اليوم، تأكيد أو إلغاء أو إتمام بضغطة واحدة، وبحث فوري بالاسم أو الكود.",
  },
  {
    icon: "shield",
    title: "صلاحيات دقيقة لكل دور",
    text: "المدير والاستقبال والطبيب — كل دور يرى ما يخصه فقط، والطبيب يدير مواعيده دون سواها.",
  },
  {
    icon: "chart",
    title: "مؤشرات وتقارير فورية",
    text: "حجوزات آخر ٧ أيام، الإيراد المتوقع، والتخصصات الأكثر طلبًا — كلها في لوحة واحدة واضحة.",
  },
  {
    icon: "bell",
    title: "استعلام ذاتي عن الحجز",
    text: "المريض يتابع حالة حجزه برقم الكود أو رقم الموبايل دون الاتصال بالعيادة، ويحصل على تأكيد فوري.",
  },
];

const STEPS = [
  { n: "١", icon: "search", title: "اختر التخصص والطبيب", text: "تصفح التخصصات والأطباء وأسعار الكشف والمواعيد المتاحة لكل طبيب." },
  { n: "٢", icon: "calendar", title: "حدد اليوم والوقت", text: "اختر من الأيام المتاحة وسترى الأوقات الفارغة فقط، ثم أدخل اسمك ورقم هاتفك." },
  { n: "٣", icon: "checkCircle", title: "احضر برقم الحجز", text: "يظهر لك كود حجز فوري مثل MW-4821 لمتابعة حالة الموعد أو تعديله مع الاستقبال." },
];

const FAQS = [
  {
    q: "هل أحتاج إلى تسجيل حساب لحجز موعد؟",
    a: "لا. اختر الطبيب والوقت ثم أدخل اسمك ورقم هاتفك فقط، وسيصدر لك رقم حجز فوري يمكنك استخدامه للاستعلام في أي وقت.",
  },
  {
    q: "كيف أعرف أن الموعد مؤكد؟",
    a: "الحجز يُؤكد تلقائيًا بمجرد إتمام الخطوات، ويظهر لك كود الحجز مباشرة. يمكنك أيضًا مراجعته من صفحة «استعلام عن حجز» برقم الكود أو رقم الموبايل.",
  },
  {
    q: "كيف تُحسب الأوقات المتاحة لكل طبيب؟",
    a: "من أيام عمل الطبيب وساعات عمله ومدة الكشف، مع استبعاد الأوقات المحجوزة تلقائيًا. أيام الجمعة عطلة افتراضية ويمكن ضبطها من إعدادات كل طبيب.",
  },
  {
    q: "هل يمكنني تجربة لوحة التحكم؟",
    a: "نعم، من صفحة تسجيل الدخول ستجد حسابات تجريبية جاهزة لمدير النظام والاستقبال والطبيب بضغطة واحدة.",
  },
];

function nextWorkDate(workDaysCsv: string) {
  const days = workDaysCsv.split(",");
  for (let i = 0; i < 10; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    if (days.includes(String(d.getDay()))) return toISODate(d);
  }
  return todayISO();
}

export default function HomePage() {
  const specialties = listSpecialties();
  const doctors = listDoctors();
  const stats = getDashboardStats();
  const heroDoctor = doctors.find((d) => d.specialty_slug === "asnan") ?? doctors[0];
  const heroDate = heroDoctor ? nextWorkDate(heroDoctor.work_days) : todayISO();
  const branches = new Set(doctors.map((d) => d.branch)).size;
  const maxWeek = Math.max(...stats.week.map((w) => w.total), 1);

  return (
    <div className="bg-surface">
      <SiteHeader />

      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-0">
          <div className="absolute -top-32 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-gradient-to-br from-brand-100 via-brand-50 to-sand-100 opacity-80 blur-3xl" />
          <div className="dots-bg absolute inset-x-0 top-0 h-[420px] opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        </div>

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:pb-24 lg:pt-20">
          {/* Copy */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-4 py-1.5 text-xs font-bold text-brand-700 shadow-sm backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
              </span>
              نظام حجز وإدارة عيادات • نسخة تجريبية حيّة
            </span>

            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.2] text-ink sm:text-5xl lg:text-[3.6rem]">
              مواعيد عيادتك…
              <br />
              <span className="bg-gradient-to-l from-brand-600 via-brand-500 to-brand-700 bg-clip-text text-transparent">
                بلا مكالمات ولا انتظار
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
              منصة واحدة يحجز بها المريض موعده في ثوانٍ، ويدير بها فريق العيادة يومه كاملًا: الأطباء، الأوقات المتاحة،
              التأكيدات، والتقارير — بواجهة عربية بالكامل.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-2xl bg-brand-700 px-7 py-4 text-base font-bold text-white shadow-xl shadow-brand-900/25 transition hover:-translate-y-0.5 hover:bg-brand-800"
              >
                احجز موعدك الآن
                <Icon name="arrowLeft" className="h-5 w-5" />
              </Link>
              <Link
                href="/lookup"
                className="inline-flex items-center gap-2 rounded-2xl border border-line bg-white px-7 py-4 text-base font-bold text-ink shadow-sm transition hover:border-brand-300 hover:bg-brand-50"
              >
                <Icon name="search" className="h-5 w-5 text-brand-600" />
                استعلام عن حجز
              </Link>
            </div>

            <ul className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-muted">
              {["تأكيد فوري للحجز", "بدون تسجيل", "عربي بالكامل RTL"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-100 text-brand-700">
                    <Icon name="check" className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Visual */}
          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="absolute -inset-8 -z-10 rounded-[3rem] bg-gradient-to-tr from-brand-200/60 via-white/40 to-sand-200/70 blur-2xl" />

            {/* Floating: nearest slots */}
            <div className="animate-floaty absolute -top-7 left-0 z-20 hidden w-52 rounded-2xl border border-white bg-white/95 p-4 shadow-xl shadow-brand-900/10 backdrop-blur sm:block">
              <p className="text-[11px] font-bold text-muted">أقرب موعد متاح</p>
              <p className="mt-0.5 text-sm font-extrabold text-ink">غدًا • {heroDoctor?.branch ?? "فرع المعادي"}</p>
              <div className="mt-3 grid grid-cols-2 gap-1.5">
                {["10:00 ص", "11:30 ص", "12:30 م", "01:30 م"].map((t, i) => (
                  <span
                    key={t}
                    className={`rounded-lg py-1.5 text-center text-[11px] font-bold ${
                      i === 1 ? "bg-brand-700 text-white shadow" : "bg-brand-50 text-brand-800"
                    }`}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Main confirmation card */}
            <div className="relative rounded-[2rem] border border-white bg-white/95 p-5 shadow-2xl shadow-brand-950/15 backdrop-blur sm:p-7">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-extrabold text-brand-700 ring-1 ring-brand-200">
                  <Icon name="checkCircle" className="h-4 w-4" />
                  تم تأكيد الحجز
                </span>
                <span className="rounded-lg bg-ink px-2.5 py-1 font-mono text-[11px] font-bold tracking-wider text-white" dir="ltr">
                  MW-4821
                </span>
              </div>

              <div className="mt-5 flex items-center gap-3.5 rounded-2xl bg-surface p-3.5">
                <DoctorAvatar name={heroDoctor?.name ?? "د. أحمد حسن"} color={heroDoctor?.color ?? "teal"} size="lg" />
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-extrabold text-ink">{heroDoctor?.name ?? "د. أحمد حسن"}</p>
                  <p className="truncate text-xs font-medium text-muted">{heroDoctor?.title ?? "استشاري زراعة وتجميل الأسنان"}</p>
                  <p className="mt-1 flex items-center gap-1 text-[11px] font-bold text-amber-600">
                    <Icon name="star" className="h-3.5 w-3.5" />
                    {heroDoctor?.rating ?? 4.9}
                    <span className="font-medium text-muted">({heroDoctor?.reviews ?? 214} تقييم)</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {[
                  { icon: "calendar", label: "التاريخ", value: formatArabicDate(heroDate, { withDay: true }) },
                  { icon: "clock", label: "الوقت", value: formatTime12("11:30") },
                  { icon: "pin", label: "الفرع", value: heroDoctor?.branch ?? "فرع المعادي" },
                  { icon: "wallet", label: "سعر الكشف", value: formatEGP(heroDoctor?.fee ?? 350) },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-line bg-white px-3.5 py-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                      <Icon name={item.icon} className="h-3.5 w-3.5 text-brand-600" />
                      {item.label}
                    </p>
                    <p className="mt-1 truncate text-sm font-extrabold text-ink">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between rounded-2xl bg-brand-900 px-4 py-3.5 text-white">
                <div>
                  <p className="text-[11px] font-medium text-brand-100/80">المريض</p>
                  <p className="text-sm font-bold">محمد عبد الله</p>
                </div>
                <div className="h-8 w-px bg-white/15" />
                <div>
                  <p className="text-[11px] font-medium text-brand-100/80">الخطوة التالية</p>
                  <p className="text-sm font-bold">احضر قبل الموعد بـ ١٠ دقائق</p>
                </div>
              </div>
            </div>

            {/* Floating: stat */}
            <div className="animate-floaty-slow absolute -bottom-8 right-0 z-20 hidden items-center gap-3 rounded-2xl border border-white bg-white/95 px-4 py-3.5 shadow-xl shadow-brand-900/10 backdrop-blur sm:flex">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Icon name="trending" className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-ink">حجوزات اليوم: {stats.todayTotal}</p>
                <p className="text-[11px] font-medium text-muted">مؤكدة {stats.counts.confirmed + stats.counts.completed} • بانتظار التأكيد {stats.counts.pending}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats strip */}
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 sm:px-8">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line shadow-sm lg:grid-cols-4">
            {[
              { value: `${specialties.length}`, label: "تخصصات طبية جاهزة" },
              { value: `${doctors.length}`, label: "أطباء في ٣ فروع" },
              { value: `${branches}`, label: "فروع تعمل من لوحة واحدة" },
              { value: "24/7", label: "حجز أونلاين بدون توقف" },
            ].map((s) => (
              <div key={s.label} className="bg-white px-6 py-6 text-center">
                <p className="font-display text-3xl font-extrabold text-brand-800">{s.value}</p>
                <p className="mt-1 text-sm font-medium text-muted">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FEATURES ============ */}
      <section id="features" className="scroll-mt-24 py-16 lg:py-24">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-extrabold text-brand-600">لماذا مواعيد؟</span>
            <h2 className="mt-3 font-display text-3xl font-extrabold leading-snug text-ink sm:text-4xl">
              كل ما تحتاجه العيادة في منصة واحدة
            </h2>
            <p className="mt-4 text-base leading-8 text-muted">
              من لحظة حجز المريض حتى تقارير نهاية اليوم — نظام واحد يربط المريض بالطبيب بالاستقبال.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <article key={f.title} className="group rounded-3xl border border-line bg-white p-7 transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-900/5">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 transition group-hover:bg-brand-700 group-hover:text-white">
                  <Icon name={f.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-display text-xl font-extrabold text-ink">{f.title}</h3>
                <p className="mt-2.5 text-sm leading-7 text-muted">{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ============ HOW IT WORKS ============ */}
      <section id="how" className="scroll-mt-24 bg-white py-16 lg:py-24">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-extrabold text-brand-600">رحلة المريض</span>
            <h2 className="mt-3 font-display text-3xl font-extrabold leading-snug text-ink sm:text-4xl">
              ثلاثة خطوات… وموعدك مؤكد
            </h2>
          </div>

          <div className="relative mt-14 grid gap-6 md:grid-cols-3">
            <div className="absolute inset-x-16 top-9 hidden h-px bg-gradient-to-l from-brand-200 via-brand-300 to-brand-200 md:block" />
            {STEPS.map((s) => (
              <div key={s.n} className="relative rounded-3xl border border-line bg-surface p-7 text-center">
                <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-700 text-white shadow-lg shadow-brand-900/25">
                  <Icon name={s.icon} className="h-7 w-7" />
                  <span className="absolute -left-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-sand-400 font-display text-sm font-extrabold text-brand-950 shadow">
                    {s.n}
                  </span>
                </span>
                <h3 className="mt-5 font-display text-xl font-extrabold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ SPECIALTIES ============ */}
      <section id="specialties" className="scroll-mt-24 py-16 lg:py-24">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-sm font-extrabold text-brand-600">التخصصات</span>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">اختر التخصص المناسب</h2>
            </div>
            <Link href="/book" className="inline-flex items-center gap-1.5 text-sm font-extrabold text-brand-700 transition hover:gap-2.5">
              ابدأ الحجز الآن
              <Icon name="arrowLeft" className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {specialties.map((sp) => (
              <Link
                key={sp.id}
                href={`/book?specialty=${sp.slug}`}
                className="group flex items-start gap-4 rounded-3xl border border-line bg-white p-6 transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl hover:shadow-brand-900/5"
              >
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-50 to-brand-100 text-brand-700 ring-1 ring-brand-100 transition group-hover:from-brand-600 group-hover:to-brand-800 group-hover:text-white">
                  <Icon name={SPECIALTY_ICONS[sp.slug] ?? "stethoscope"} className="h-7 w-7" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-lg font-extrabold text-ink">{sp.name}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">{sp.description}</p>
                  <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-[11px] font-bold text-brand-800">
                    <Icon name="users" className="h-3.5 w-3.5" />
                    {sp.doctors_count} أطباء متاحون
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============ DOCTORS ============ */}
      <section id="doctors" className="scroll-mt-24 bg-white py-16 lg:py-24">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-sm font-extrabold text-brand-600">نخبة الأطباء</span>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">أطباء تثق بهم… في متناول يدك</h2>
            </div>
            <p className="max-w-sm text-sm leading-7 text-muted">
              كل طبيب له أيام عمل وساعات ومدة كشف خاصة، والنظام يحسب الأوقات المتاحة له تلقائيًا.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {doctors.slice(0, 4).map((d) => (
              <article key={d.id} className="flex flex-col rounded-3xl border border-line bg-surface p-6 transition hover:-translate-y-1 hover:border-brand-200 hover:bg-white hover:shadow-xl hover:shadow-brand-900/5">
                <div className="flex items-center gap-3.5">
                  <DoctorAvatar name={d.name} color={d.color} size="lg" />
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-lg font-extrabold text-ink">{d.name}</h3>
                    <p className="mt-0.5 text-xs font-bold text-brand-700">{d.specialty_name}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs font-bold text-amber-600">
                      <Icon name="star" className="h-3.5 w-3.5" />
                      {d.rating}
                      <span className="font-medium text-muted">• {d.experience_years} سنة خبرة</span>
                    </p>
                  </div>
                </div>
                <p className="mt-4 line-clamp-2 min-h-[2.5rem] text-sm leading-6 text-muted">{d.title}</p>
                <div className="mt-4 space-y-1.5 text-xs font-semibold text-muted">
                  <p className="flex items-center gap-1.5">
                    <Icon name="pin" className="h-3.5 w-3.5 text-brand-600" />
                    {d.branch}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Icon name="clock" className="h-3.5 w-3.5 text-brand-600" />
                    {formatTimeRange(d.start_time, d.end_time)}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                  <p className="text-sm font-extrabold text-ink">
                    {formatEGP(d.fee)} <span className="text-[11px] font-medium text-muted">/ الكشف</span>
                  </p>
                  <Link
                    href={`/book?doctor=${d.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white shadow-md shadow-brand-900/15 transition hover:bg-brand-800"
                  >
                    احجز معه
                    <Icon name="arrowLeft" className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link href="/book" className="inline-flex items-center gap-1.5 text-sm font-extrabold text-brand-700 transition hover:gap-2.5">
              عرض كل الأطباء وحجز موعد
              <Icon name="arrowLeft" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ============ DASHBOARD PREVIEW ============ */}
      <section id="dashboard" className="scroll-mt-24 py-16 lg:py-24">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 px-6 py-12 text-white sm:px-12 lg:px-16 lg:py-16">
            <div className="dots-bg pointer-events-none absolute inset-0 opacity-[0.12]" />
            <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-sand-500/20 blur-3xl" />

            <div className="relative grid items-center gap-12 lg:grid-cols-2">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold text-brand-100 ring-1 ring-white/15">
                  <Icon name="grid" className="h-4 w-4" />
                  لوحة تحكم متكاملة
                </span>
                <h2 className="mt-5 font-display text-3xl font-extrabold leading-snug sm:text-4xl">
                  فريق العيادة يشوف الصورة كاملة… <span className="text-sand-400">من شاشة واحدة</span>
                </h2>
                <p className="mt-4 max-w-lg text-base leading-8 text-brand-100/85">
                  مواعيد اليوم، الحالات المنتظرة للتأكيد، الإيراد المتوقع، وأداء كل طبيب — محدثة لحظيًا مع كل حجز جديد.
                </p>

                <ul className="mt-7 space-y-3.5">
                  {[
                    "تأكيد أو إلغاء أو إتمام الموعد بضغطة واحدة",
                    "بحث فوري بالاسم أو رقم الموبايل أو كود الحجز",
                    "إضافة أطباء جدد وإيقاف/تفعيل أي طبيب",
                    "الطبيب يرى مواعيده فقط — والمدير يراه الجميع",
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-3 text-sm font-medium text-brand-50">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sand-400 text-brand-950">
                        <Icon name="check" className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-extrabold text-brand-900 shadow-xl shadow-black/20 transition hover:-translate-y-0.5 hover:bg-brand-50"
                  >
                    <Icon name="lock" className="h-4 w-4" />
                    جرّب لوحة التحكم
                  </Link>
                  <Link
                    href="/lookup"
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/25 px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-white/10"
                  >
                    استعلام عن حجز
                  </Link>
                </div>
              </div>

              {/* Mini dashboard mock (live numbers) */}
              <div className="relative">
                <div className="rounded-3xl border border-white/15 bg-white p-5 text-ink shadow-2xl shadow-black/30 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-muted">نظرة عامة • اليوم</p>
                      <p className="mt-1 font-display text-xl font-extrabold text-ink">مواعيد اليوم</p>
                    </div>
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                      <Icon name="calendarCheck" className="h-5 w-5" />
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-3">
                    <div className="rounded-2xl bg-brand-700 p-3.5 text-white">
                      <p className="text-[11px] font-medium text-brand-100/85">إجمالي المواعيد</p>
                      <p className="mt-1 font-display text-2xl font-extrabold">{stats.todayTotal}</p>
                    </div>
                    <div className="rounded-2xl bg-surface p-3.5">
                      <p className="text-[11px] font-semibold text-muted">مؤكدة</p>
                      <p className="mt-1 font-display text-2xl font-extrabold text-ink">{stats.counts.confirmed}</p>
                    </div>
                    <div className="rounded-2xl bg-sand-50 p-3.5">
                      <p className="text-[11px] font-semibold text-amber-700">بانتظار التأكيد</p>
                      <p className="mt-1 font-display text-2xl font-extrabold text-ink">{stats.counts.pending}</p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-2xl border border-line p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-extrabold text-ink">حجوزات آخر ٧ أيام</p>
                      <p className="text-[11px] font-semibold text-muted">الإيراد المتوقع اليوم: {formatEGP(stats.expectedRevenue)}</p>
                    </div>
                    <div className="mt-4 flex h-28 items-end justify-between gap-2.5">
                      {stats.week.map((w) => (
                        <div key={w.iso} className="flex flex-1 flex-col items-center gap-2">
                          <div className="relative flex h-24 w-full items-end justify-center">
                            <div
                              className="w-full max-w-[26px] rounded-t-lg bg-gradient-to-t from-brand-700 to-brand-400"
                              style={{ height: `${Math.max(10, Math.round((w.total / maxWeek) * 100))}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-semibold text-muted">{w.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-2xl bg-surface px-4 py-3">
                    <p className="text-xs font-bold text-ink">مرضى الشهر</p>
                    <p className="text-sm font-extrabold text-brand-800">{stats.monthPatients} مريضًا</p>
                  </div>
                </div>
                <div className="absolute -bottom-5 -left-4 hidden rotate-[-3deg] rounded-2xl border border-white bg-white px-4 py-3 shadow-xl sm:block">
                  <p className="text-[11px] font-semibold text-muted">أعلى تخصص طلبًا</p>
                  <p className="text-sm font-extrabold text-ink">{stats.topSpecialties[0]?.name ?? "طب الأسنان"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section id="faq" className="scroll-mt-24 bg-white py-16 lg:py-24">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <span className="text-sm font-extrabold text-brand-600">الأسئلة الشائعة</span>
            <h2 className="mt-3 font-display text-3xl font-extrabold leading-snug text-ink sm:text-4xl">عندك سؤال؟ الإجابة هنا</h2>
            <p className="mt-4 text-sm leading-8 text-muted">
              لم تجد إجابتك؟ جرّب النظام بنفسك مباشرة — الحجز والاستعلام ولوحة التحكم كلها متاحة لك بدون أي إعداد.
            </p>
            <Link href="/book" className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-brand-700 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-brand-900/20 transition hover:bg-brand-800">
              احجز موعد تجريبي
              <Icon name="arrowLeft" className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-3">
            {FAQS.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-line bg-surface p-5 transition open:border-brand-200 open:bg-white open:shadow-lg open:shadow-brand-900/5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-extrabold text-ink marker:hidden [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-brand-700 ring-1 ring-line transition group-open:rotate-180 group-open:bg-brand-700 group-open:text-white group-open:ring-brand-700">
                    <Icon name="chevronDown" className="h-4 w-4" />
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-8 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-l from-brand-700 via-brand-800 to-brand-950 px-6 py-14 text-center text-white sm:px-12">
            <div className="dots-bg pointer-events-none absolute inset-0 opacity-10" />
            <div className="pointer-events-none absolute -top-20 right-1/4 h-56 w-56 rounded-full bg-sand-400/25 blur-3xl" />
            <h2 className="relative font-display text-3xl font-extrabold sm:text-4xl">جاهز تجرّب «مواعيد» بنفسك؟</h2>
            <p className="relative mx-auto mt-4 max-w-xl text-base leading-8 text-brand-100/85">
              احجز موعدًا تجريبيًا في أقل من دقيقة، أو ادخل لوحة التحكم وشاهد كيف تُدار العيادة.
            </p>
            <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/book" className="inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-4 text-base font-extrabold text-brand-900 shadow-xl shadow-black/20 transition hover:-translate-y-0.5">
                احجز موعدك الآن
                <Icon name="arrowLeft" className="h-5 w-5" />
              </Link>
              <Link href="/login" className="inline-flex items-center gap-2 rounded-2xl border border-white/25 px-7 py-4 text-base font-extrabold text-white transition hover:bg-white/10">
                <Icon name="lock" className="h-5 w-5" />
                دخول لوحة التحكم
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="border-t border-line bg-white">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-7 text-muted">
              «مواعيد» منصة عربية لحجز وإدارة مواعيد العيادات: حجز أونلاين على مدار الساعة، لوحة تحكم للفريق، وصلاحيات
              دقيقة لكل دور.
            </p>
          </div>
          <div>
            <h4 className="font-display text-base font-extrabold text-ink">روابط سريعة</h4>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-muted">
              <li><Link className="hover:text-brand-700" href="/book">حجز موعد</Link></li>
              <li><Link className="hover:text-brand-700" href="/lookup">استعلام عن حجز</Link></li>
              <li><Link className="hover:text-brand-700" href="/login">لوحة التحكم</Link></li>
              <li><Link className="hover:text-brand-700" href="/#faq">الأسئلة الشائعة</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-display text-base font-extrabold text-ink">تواصل معنا</h4>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-muted">
              <li className="flex items-center gap-2">
                <Icon name="phone" className="h-4 w-4 text-brand-600" />
                <span dir="ltr">+20 100 000 0000</span>
              </li>
              <li className="flex items-center gap-2">
                <Icon name="mail" className="h-4 w-4 text-brand-600" />
                <span dir="ltr">hello@mawaid.demo</span>
              </li>
              <li className="flex items-center gap-2">
                <Icon name="pin" className="h-4 w-4 text-brand-600" />
                المعادي • مدينة نصر • ٦ أكتوبر
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-line">
          <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 px-5 py-5 text-xs font-medium text-muted sm:flex-row sm:px-8">
            <p>© {new Date().getFullYear()} مواعيد — مشروع تجريبي للعرض في معرض الأعمال.</p>
            <p>
              صُمّم وطُوّر بواسطة <span className="font-extrabold text-ink">مصطفى راضي</span> — Full Stack Developer
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
