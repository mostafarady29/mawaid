"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Icon } from "@/components/icons";

const DEMO_ACCOUNTS = [
  {
    role: "مدير النظام",
    email: "admin@mawaid.demo",
    desc: "كل الصلاحيات: المواعيد، الأطباء، التقارير",
    icon: "shield",
  },
  {
    role: "الاستقبال",
    email: "reception@mawaid.demo",
    desc: "إدارة مواعيد اليوم وتأكيد الحجوزات",
    icon: "clipboard",
  },
  {
    role: "طبيب — د. أحمد حسن",
    email: "ahmed@mawaid.demo",
    desc: "يرى مواعيده فقط ويحدّث حالتها",
    icon: "stethoscope",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  async function login(emailValue: string, passwordValue: string, key: string) {
    setError(null);
    if (!emailValue.trim() || !passwordValue) {
      setError("أدخل البريد الإلكتروني وكلمة المرور");
      return;
    }
    setLoading(key);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailValue.trim(), password: passwordValue }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "تعذر تسجيل الدخول");
        setLoading(null);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخادم — حاول مرة أخرى");
      setLoading(null);
    }
  }

  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-[1fr_1.05fr]">
      {/* Visual panel */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="dots-bg pointer-events-none absolute inset-0 opacity-[0.12]" />
        <div className="pointer-events-none absolute -left-20 top-24 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -right-10 h-72 w-72 rounded-full bg-sand-500/20 blur-3xl" />

        <div className="relative">
          <Logo light />
        </div>

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold text-brand-100 ring-1 ring-white/15">
            <Icon name="grid" className="h-4 w-4" />
            لوحة تحكم فريق العيادة
          </span>
          <h2 className="mt-5 max-w-md font-display text-4xl font-extrabold leading-snug">
            يوم العيادة كله… <span className="text-sand-400">أمام عينيك</span>
          </h2>
          <p className="mt-4 max-w-md text-base leading-8 text-brand-100/85">
            مواعيد اليوم، الحالات المنتظرة للتأكيد، الإيراد المتوقع، وأداء الأطباء — محدثة لحظيًا مع كل حجز جديد.
          </p>

          <div className="mt-8 grid max-w-md grid-cols-3 gap-3">
            {[
              { icon: "calendarCheck", label: "تأكيد بضغطة" },
              { icon: "shield", label: "صلاحيات دقيقة" },
              { icon: "chart", label: "تقارير فورية" },
            ].map((f) => (
              <div key={f.label} className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
                <Icon name={f.icon} className="h-5 w-5 text-sand-400" />
                <p className="mt-2 text-xs font-bold text-white">{f.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-brand-100/60">
          نسخة تجريبية للعرض — صُممت وطُوّرت بواسطة <span className="font-bold text-white">مصطفى راضي</span>
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-between lg:hidden">
            <Logo />
            <Link href="/" className="rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-bold text-ink">
              الرئيسية
            </Link>
          </div>

          <div className="mt-8 lg:mt-0">
            <span className="text-xs font-extrabold text-brand-600">تسجيل الدخول</span>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-ink">أهلًا بعودتك 👋</h1>
            <p className="mt-2 text-sm leading-7 text-muted">
              ادخل إلى لوحة تحكم فريق العيادة لإدارة المواعيد ومتابعة اليوم.
            </p>
          </div>

          <form
            className="mt-7 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              void login(email, password, "form");
            }}
          >
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-extrabold text-ink">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted/60">
                  <Icon name="mail" className="h-4 w-4" />
                </span>
                <input
                  id="email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@mawaid.demo"
                  autoComplete="username"
                  className="w-full rounded-2xl border border-line bg-white py-3.5 pr-11 pl-4 text-left text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-muted/50 focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-extrabold text-ink">
                كلمة المرور
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted/60">
                  <Icon name="lock" className="h-4 w-4" />
                </span>
                <input
                  id="password"
                  type="password"
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full rounded-2xl border border-line bg-white py-3.5 pr-11 pl-4 text-left text-sm font-semibold text-ink outline-none transition placeholder:text-muted/50 focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading !== null}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-700 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-brand-900/20 transition hover:bg-brand-800 disabled:opacity-60"
            >
              {loading === "form" ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : (
                <Icon name="logout" className="h-4 w-4 rotate-180" />
              )}
              تسجيل الدخول
            </button>
          </form>

          <div className="mt-8">
            <div className="flex items-center gap-3">
              <span className="h-px flex-1 bg-line" />
              <span className="text-[11px] font-bold text-muted">أو ادخل بحساب تجريبي جاهز</span>
              <span className="h-px flex-1 bg-line" />
            </div>

            <div className="mt-4 space-y-2.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={loading !== null}
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword("demo1234");
                    void login(acc.email, "demo1234", acc.email);
                  }}
                  className="group flex w-full items-center gap-3.5 rounded-2xl border border-line bg-white p-3.5 text-right transition hover:border-brand-300 hover:bg-brand-50/60 disabled:opacity-60"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 transition group-hover:bg-brand-700 group-hover:text-white">
                    <Icon name={acc.icon} className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-extrabold text-ink">{acc.role}</span>
                    <span className="block truncate text-xs text-muted">{acc.desc}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-surface px-2.5 py-1.5 text-[11px] font-extrabold text-brand-700">
                    {loading === acc.email ? (
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand-300 border-t-brand-700" />
                    ) : (
                      <>
                        دخول
                        <Icon name="arrowLeft" className="h-3.5 w-3.5" />
                      </>
                    )}
                  </span>
                </button>
              ))}
            </div>

            <p className="mt-4 rounded-xl bg-surface px-4 py-3 text-center text-[11px] font-semibold text-muted">
              كلمة المرور الموحدة للحسابات التجريبية: <span className="font-mono font-bold text-ink">demo1234</span>
            </p>
          </div>

          <p className="mt-7 text-center text-xs text-muted">
            <Link href="/" className="font-bold text-brand-700 hover:underline">
              ← العودة إلى الصفحة الرئيسية
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
