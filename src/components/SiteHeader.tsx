import Link from "next/link";
import { Logo } from "./Logo";
import { Icon } from "./icons";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between px-5 sm:px-8">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm font-semibold text-muted lg:flex">
          <Link className="transition hover:text-brand-700" href="/#features">المميزات</Link>
          <Link className="transition hover:text-brand-700" href="/#how">كيف يعمل</Link>
          <Link className="transition hover:text-brand-700" href="/#specialties">التخصصات</Link>
          <Link className="transition hover:text-brand-700" href="/#doctors">الأطباء</Link>
          <Link className="transition hover:text-brand-700" href="/#dashboard">لوحة التحكم</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="hidden items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-50 sm:inline-flex"
          >
            <Icon name="lock" className="h-4 w-4 text-brand-600" />
            تسجيل الدخول
          </Link>
          <Link
            href="/book"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-900/20 transition hover:bg-brand-800"
          >
            احجز موعدك
            <Icon name="arrowLeft" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
