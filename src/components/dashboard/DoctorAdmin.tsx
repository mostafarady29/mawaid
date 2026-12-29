"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

export function DoctorToggle({ id, active }: { id: number; active: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/doctors/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !active }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "تعذر تحديث حالة الطبيب");
        return;
      }
      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخادم");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-extrabold transition disabled:opacity-50 ${
          active
            ? "border border-line bg-white text-rose-600 hover:border-rose-200 hover:bg-rose-50"
            : "bg-brand-700 text-white hover:bg-brand-800"
        }`}
      >
        {busy && <span className="h-3 w-3 animate-spin rounded-full border-2 border-current/30 border-t-current" />}
        {active ? "إيقاف مؤقت" : "تفعيل الطبيب"}
      </button>
      {error && <span className="text-[10px] font-bold text-rose-600">{error}</span>}
    </div>
  );
}

const BRANCHES = ["فرع المعادي", "فرع مدينة نصر", "فرع أكتوبر"];

export function AddDoctorForm({ specialties }: { specialties: { id: number; name: string }[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [specialtyId, setSpecialtyId] = useState(String(specialties[0]?.id ?? ""));
  const [branch, setBranch] = useState(BRANCHES[0]);
  const [fee, setFee] = useState("350");
  const [experience, setExperience] = useState("8");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("18:00");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setBusy(true);
    try {
      const res = await fetch("/api/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          title,
          specialtyId: Number(specialtyId),
          branch,
          fee: Number(fee),
          experience: Number(experience),
          startTime,
          endTime,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "تعذر إضافة الطبيب");
        return;
      }
      setSuccess(`تمت إضافة ${name.trim()} بنجاح وأصبح متاحًا للحجز فورًا.`);
      setName("");
      setTitle("");
      setFee("350");
      setExperience("8");
      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخادم");
    } finally {
      setBusy(false);
    }
  }

  const inputCls =
    "w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-muted/60 focus:border-brand-400 focus:bg-white";
  const labelCls = "mb-1.5 block text-xs font-extrabold text-ink";

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="doc-name" className={labelCls}>اسم الطبيب</label>
        <input id="doc-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="د. اسم الطبيب" className={inputCls} />
      </div>
      <div>
        <label htmlFor="doc-title" className={labelCls}>المسمى الوظيفي</label>
        <input id="doc-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="استشاري / أخصائي…" className={inputCls} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="doc-specialty" className={labelCls}>التخصص</label>
          <select id="doc-specialty" value={specialtyId} onChange={(e) => setSpecialtyId(e.target.value)} className={inputCls}>
            {specialties.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="doc-branch" className={labelCls}>الفرع</label>
          <select id="doc-branch" value={branch} onChange={(e) => setBranch(e.target.value)} className={inputCls}>
            {BRANCHES.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="doc-fee" className={labelCls}>سعر الكشف (ج.م)</label>
          <input id="doc-fee" type="number" min={50} max={5000} value={fee} onChange={(e) => setFee(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="doc-exp" className={labelCls}>سنوات الخبرة</label>
          <input id="doc-exp" type="number" min={1} max={60} value={experience} onChange={(e) => setExperience(e.target.value)} className={inputCls} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="doc-start" className={labelCls}>بداية العمل</label>
          <input id="doc-start" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="doc-end" className={labelCls}>نهاية العمل</label>
          <input id="doc-end" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className={inputCls} />
        </div>
      </div>
      <p className="rounded-xl bg-surface px-3.5 py-2.5 text-[11px] leading-5 text-muted">
        أيام العمل الافتراضية: السبت – الخميس (الجمعة عطلة)، ومدة الكشف ٣٠ دقيقة.
      </p>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700">
          <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-start gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-xs font-bold text-brand-800">
          <Icon name="checkCircle" className="mt-0.5 h-4 w-4 shrink-0" />
          {success}
        </div>
      )}

      <button
        type="submit"
        disabled={busy}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-brand-900/15 transition hover:bg-brand-800 disabled:opacity-60"
      >
        {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Icon name="plus" className="h-4 w-4" />}
        إضافة الطبيب
      </button>
    </form>
  );
}
