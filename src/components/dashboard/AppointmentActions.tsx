"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import type { AppointmentStatus } from "@/lib/format";

interface Action {
  status: AppointmentStatus;
  label: string;
  className: string;
}

const ACTIONS_BY_STATUS: Record<AppointmentStatus, Action[]> = {
  pending: [
    { status: "confirmed", label: "تأكيد", className: "bg-brand-700 text-white hover:bg-brand-800" },
    { status: "cancelled", label: "إلغاء", className: "border border-line bg-white text-rose-600 hover:border-rose-200 hover:bg-rose-50" },
  ],
  confirmed: [
    { status: "completed", label: "تم الحضور", className: "bg-sky-600 text-white hover:bg-sky-700" },
    { status: "cancelled", label: "إلغاء", className: "border border-line bg-white text-rose-600 hover:border-rose-200 hover:bg-rose-50" },
  ],
  completed: [{ status: "confirmed", label: "إعادة فتح", className: "border border-line bg-white text-muted hover:bg-surface" }],
  cancelled: [{ status: "confirmed", label: "إعادة تأكيد", className: "bg-brand-700 text-white hover:bg-brand-800" }],
};

export function AppointmentActions({ id, status }: { id: number; status: AppointmentStatus }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const actions = ACTIONS_BY_STATUS[status] ?? [];

  async function update(next: AppointmentStatus) {
    setBusy(next);
    setError(null);
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "تعذر تحديث الموعد");
        return;
      }
      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخادم");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {actions.map((a) => (
        <button
          key={a.status}
          type="button"
          disabled={busy !== null}
          onClick={() => update(a.status)}
          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold transition disabled:opacity-50 ${a.className}`}
        >
          {busy === a.status && <span className="h-3 w-3 animate-spin rounded-full border-2 border-current/30 border-t-current" />}
          {a.label}
        </button>
      ))}
      {error && (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600" title={error}>
          <Icon name="info" className="h-3.5 w-3.5" />
          {error}
        </span>
      )}
    </div>
  );
}
