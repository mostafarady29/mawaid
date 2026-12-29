export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export const STATUS_META: Record<AppointmentStatus, { label: string; className: string; dot: string }> = {
  pending: { label: "بانتظار التأكيد", className: "bg-amber-50 text-amber-700 ring-amber-200", dot: "bg-amber-500" },
  confirmed: { label: "مؤكد", className: "bg-brand-50 text-brand-700 ring-brand-200", dot: "bg-brand-500" },
  completed: { label: "تم الحضور", className: "bg-sky-50 text-sky-700 ring-sky-200", dot: "bg-sky-500" },
  cancelled: { label: "ملغي", className: "bg-rose-50 text-rose-700 ring-rose-200", dot: "bg-rose-500" },
};

export const ROLE_LABEL: Record<string, string> = {
  admin: "مدير النظام",
  reception: "الاستقبال",
  doctor: "طبيب",
};

export function formatEGP(n: number) {
  return `${new Intl.NumberFormat("ar-EG").format(n)} ج.م`;
}

export function formatArabicDate(iso: string, opts: { withDay?: boolean } = {}) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  try {
    return new Intl.DateTimeFormat("ar-EG", {
      day: "numeric",
      month: "long",
      ...(opts.withDay ? { weekday: "long" } : {}),
    }).format(dt);
  } catch {
    return iso;
  }
}

export function formatTime12(t: string) {
  const [h, m] = t.split(":").map(Number);
  const suffix = h < 12 ? "ص" : "م";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function formatTimeRange(start: string, end: string) {
  return `${formatTime12(start)} – ${formatTime12(end)}`;
}

export function initials(name: string) {
  const clean = name.replace(/^د\.\s*/, "").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((p) => p[0]).join("");
}

export function relativeDayLabel(iso: string, todayIso: string) {
  const [y1, m1, d1] = iso.split("-").map(Number);
  const [y2, m2, d2] = todayIso.split("-").map(Number);
  const diff = Math.round((new Date(y1, m1 - 1, d1).getTime() - new Date(y2, m2 - 1, d2).getTime()) / 86400000);
  if (diff === 0) return "اليوم";
  if (diff === 1) return "غدًا";
  if (diff === -1) return "أمس";
  const wd = new Intl.DateTimeFormat("ar-EG", { weekday: "short" }).format(new Date(y1, m1 - 1, d1));
  return wd;
}
