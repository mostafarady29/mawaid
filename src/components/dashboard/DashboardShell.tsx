"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { Icon } from "@/components/icons";
import { ROLE_LABEL, initials } from "@/lib/format";

interface ShellUser {
  name: string;
  email: string;
  role: string;
}

const NAV = [
  { href: "/dashboard", label: "نظرة عامة", icon: "home", adminOnly: false, exact: true },
  { href: "/dashboard/appointments", label: "المواعيد", icon: "calendar", adminOnly: false, exact: false },
  { href: "/dashboard/doctors", label: "الأطباء", icon: "stethoscope", adminOnly: true, exact: false },
];

export function DashboardShell({ user, children }: { user: ShellUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const items = NAV.filter((n) => !n.adminOnly || user.role === "admin");

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] items-center justify-between border-b border-line px-6">
        <Logo href="/dashboard" />
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="grid h-9 w-9 place-items-center rounded-xl text-muted transition hover:bg-surface lg:hidden"
          aria-label="إغلاق القائمة"
        >
          <Icon name="x" className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1.5 px-4 py-5">
        <p className="px-3 pb-2 text-[11px] font-extrabold text-muted/70">القائمة الرئيسية</p>
        {items.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-extrabold transition ${
                active
                  ? "bg-brand-700 text-white shadow-lg shadow-brand-900/20"
                  : "text-muted hover:bg-surface hover:text-ink"
              }`}
            >
              <Icon name={item.icon} className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}

        <div className="pt-3">
          <p className="px-3 pb-2 text-[11px] font-extrabold text-muted/70">اختصارات</p>
          <Link
            href="/book"
            target="_blank"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-muted transition hover:bg-surface hover:text-ink"
          >
            <Icon name="plus" className="h-5 w-5" />
            صفحة الحجز العامة
            <Icon name="arrowLeft" className="mr-auto h-4 w-4 rotate-45 opacity-50" />
          </Link>
          <Link
            href="/lookup"
            target="_blank"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-muted transition hover:bg-surface hover:text-ink"
          >
            <Icon name="search" className="h-5 w-5" />
            صفحة الاستعلام
            <Icon name="arrowLeft" className="mr-auto h-4 w-4 rotate-45 opacity-50" />
          </Link>
        </div>
      </nav>

      <div className="border-t border-line p-4">
        <div className="flex items-center gap-3 rounded-2xl bg-surface p-3.5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-800 font-display text-sm font-extrabold text-white shadow-md">
            {initials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-extrabold text-ink">{user.name}</p>
            <p className="truncate text-[11px] font-semibold text-brand-700">{ROLE_LABEL[user.role] ?? user.role}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          disabled={loggingOut}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-white px-4 py-3 text-sm font-extrabold text-rose-600 transition hover:border-rose-200 hover:bg-rose-50 disabled:opacity-60"
        >
          <Icon name="logout" className="h-4 w-4" />
          {loggingOut ? "جارٍ الخروج…" : "تسجيل الخروج"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[280px] shrink-0 border-l border-line bg-white lg:block">{sidebar}</aside>

      {/* Mobile sidebar */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="إغلاق"
            className="absolute inset-0 bg-brand-950/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 right-0 w-[290px] max-w-[85vw] bg-white shadow-2xl">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {/* Mobile topbar */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur-xl lg:hidden">
          <Logo href="/dashboard" />
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-line text-ink transition hover:bg-surface"
            aria-label="فتح القائمة"
          >
            <Icon name="menu" className="h-5 w-5" />
          </button>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
