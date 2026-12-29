import Link from "next/link";
import { Logo } from "./Logo";
import { Icon } from "./icons";

export function SimpleHeader({ backHref = "/", backLabel = "العودة للرئيسية" }: { backHref?: string; backLabel?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between px-5 sm:px-8">
        <Logo />
        <div className="flex items-center gap-2">
          <Link
            href="/lookup"
            className="hidden items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-muted transition hover:bg-brand-50 hover:text-brand-800 sm:inline-flex"
          >
            <Icon name="search" className="h-4 w-4" />
            استعلام عن حجز
          </Link>
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-brand-300 hover:bg-brand-50"
          >
            <Icon name="arrowRight" className="h-4 w-4 text-brand-600" />
            {backLabel}
          </Link>
        </div>
      </div>
    </header>
  );
}
