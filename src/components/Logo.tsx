import Link from "next/link";

export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5">
      <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-800 text-white shadow-lg shadow-brand-900/25">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="4" />
          <path d="M16 2v4M8 2v4M3 10h18" />
          <path d="m9 16 2 2 4-4" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className={`block font-display text-xl font-extrabold ${light ? "text-white" : "text-ink"}`}>مواعيد</span>
        <span className={`block text-[10px] font-semibold tracking-[0.25em] ${light ? "text-white/60" : "text-muted"}`}>MAWAID</span>
      </span>
    </Link>
  );
}
