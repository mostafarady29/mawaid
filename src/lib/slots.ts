export function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export function toISODate(d: Date) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function timeToMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function minToTime(m: number) {
  return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
}

/** Every slot start between opening and closing time (last slot starts slotMinutes before closing). */
export function generateSlots(start: string, end: string, stepMinutes: number): string[] {
  const out: string[] = [];
  const endMin = timeToMin(end);
  for (let m = timeToMin(start); m + stepMinutes <= endMin; m += stepMinutes) {
    out.push(minToTime(m));
  }
  return out;
}

export function dayOfWeekFromISO(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).getDay();
}

export function isValidISODate(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}
