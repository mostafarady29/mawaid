import { initials } from "@/lib/format";

const COLORS: Record<string, string> = {
  teal: "from-teal-400 to-teal-700",
  rose: "from-rose-400 to-rose-700",
  amber: "from-amber-400 to-orange-600",
  sky: "from-sky-400 to-blue-700",
  indigo: "from-indigo-400 to-indigo-700",
  emerald: "from-emerald-400 to-emerald-700",
  slate: "from-slate-400 to-slate-700",
  fuchsia: "from-fuchsia-400 to-fuchsia-700",
};

const SIZES = {
  sm: "h-9 w-9 rounded-xl text-xs",
  md: "h-12 w-12 rounded-2xl text-sm",
  lg: "h-16 w-16 rounded-2xl text-lg",
};

export function DoctorAvatar({
  name,
  color,
  size = "md",
}: {
  name: string;
  color: string;
  size?: keyof typeof SIZES;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br ${COLORS[color] ?? COLORS.teal} ${SIZES[size]} font-display font-extrabold text-white shadow-md`}
    >
      {initials(name)}
    </span>
  );
}
