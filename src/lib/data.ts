import { getDb } from "./db";
import { toISODate, pad2 } from "./slots";
import type { AppointmentStatus } from "./format";

export type { AppointmentStatus };

export interface SpecialtyRow {
  id: number;
  name: string;
  slug: string;
  description: string;
  doctors_count: number;
}

export interface DoctorRow {
  id: number;
  name: string;
  specialty_id: number;
  specialty_name: string;
  specialty_slug: string;
  title: string;
  fee: number;
  branch: string;
  start_time: string;
  end_time: string;
  slot_minutes: number;
  work_days: string;
  rating: number;
  reviews: number;
  experience_years: number;
  color: string;
  active: number;
}

export interface AppointmentRow {
  id: number;
  code: string;
  doctor_id: number;
  doctor_name: string;
  specialty_name: string;
  patient_name: string;
  patient_phone: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  notes: string | null;
  created_at: string;
  fee: number;
  branch: string;
  color: string;
}

export function todayISO() {
  return toISODate(new Date());
}

/** node:sqlite returns rows with a null prototype; spread them so they can cross the Server -> Client boundary. */
function plain<T>(rows: unknown): T[] {
  return (rows as T[]).map((r) => ({ ...r }));
}

function plainOne<T>(row: unknown): T | null {
  return row ? ({ ...(row as T) } as T) : null;
}

export function listSpecialties(): SpecialtyRow[] {
  const db = getDb();
  return plain<SpecialtyRow>(
    db
      .prepare(
        `SELECT s.id, s.name, s.slug, s.description,
                (SELECT COUNT(*) FROM doctors d WHERE d.specialty_id = s.id AND d.active = 1) AS doctors_count
         FROM specialties s ORDER BY s.id`
      )
      .all()
  );
}

const DOCTOR_SELECT = `
  SELECT d.id, d.name, d.specialty_id, s.name AS specialty_name, s.slug AS specialty_slug,
         d.title, d.fee, d.branch, d.start_time, d.end_time, d.slot_minutes, d.work_days,
         d.rating, d.reviews, d.experience_years, d.color, d.active
  FROM doctors d JOIN specialties s ON s.id = d.specialty_id
`;

export function listDoctors(opts: { specialty?: string; includeInactive?: boolean } = {}): DoctorRow[] {
  const db = getDb();
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (!opts.includeInactive) where.push("d.active = 1");
  if (opts.specialty) {
    where.push("s.slug = ?");
    params.push(opts.specialty);
  }
  const sql = `${DOCTOR_SELECT} ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY d.rating DESC, d.reviews DESC`;
  return plain<DoctorRow>(db.prepare(sql).all(...params));
}

export function getDoctor(id: number): DoctorRow | null {
  const db = getDb();
  return plainOne<DoctorRow>(db.prepare(`${DOCTOR_SELECT} WHERE d.id = ?`).get(id));
}

const APPT_SELECT = `
  SELECT a.id, a.code, a.doctor_id, d.name AS doctor_name, s.name AS specialty_name,
         a.patient_name, a.patient_phone, a.date, a.time, a.status, a.notes, a.created_at,
         d.fee AS fee, d.branch AS branch, d.color AS color
  FROM appointments a
  JOIN doctors d ON d.id = a.doctor_id
  JOIN specialties s ON s.id = d.specialty_id
`;

export interface AppointmentFilters {
  date?: string;
  from?: string;
  to?: string;
  status?: string;
  doctorId?: number | null;
  q?: string;
  limit?: number;
  order?: "asc" | "desc";
}

export function listAppointments(filters: AppointmentFilters = {}): AppointmentRow[] {
  const db = getDb();
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (filters.date) {
    where.push("a.date = ?");
    params.push(filters.date);
  }
  if (filters.from) {
    where.push("a.date >= ?");
    params.push(filters.from);
  }
  if (filters.to) {
    where.push("a.date <= ?");
    params.push(filters.to);
  }
  if (filters.status && filters.status !== "all") {
    where.push("a.status = ?");
    params.push(filters.status);
  }
  if (filters.doctorId) {
    where.push("a.doctor_id = ?");
    params.push(filters.doctorId);
  }
  if (filters.q) {
    where.push("(a.patient_name LIKE ? OR a.patient_phone LIKE ? OR a.code LIKE ? OR d.name LIKE ?)");
    const like = `%${filters.q}%`;
    params.push(like, like, like, like);
  }
  const order = filters.order === "asc" ? "ASC" : "DESC";
  const limit = filters.limit ?? 200;
  const sql = `${APPT_SELECT} ${where.length ? "WHERE " + where.join(" AND ") : ""}
               ORDER BY a.date ${order}, a.time ${order} LIMIT ?`;
  params.push(limit);
  return plain<AppointmentRow>(db.prepare(sql).all(...params));
}

export function lookupBookings(q: string): AppointmentRow[] {
  const db = getDb();
  const clean = q.trim();
  if (!clean) return [];
  const rows = plain<AppointmentRow>(
    db
      .prepare(
        `${APPT_SELECT} WHERE upper(a.code) = upper(?) OR a.patient_phone = ? ORDER BY a.date DESC, a.time DESC LIMIT 12`
      )
      .all(clean, clean)
  );
  return rows;
}

export interface DashboardStats {
  today: string;
  counts: Record<AppointmentStatus, number>;
  todayTotal: number;
  expectedRevenue: number;
  monthPatients: number;
  week: { iso: string; label: string; total: number; completed: number }[];
  topSpecialties: { name: string; count: number }[];
  doctorsToday: { id: number; name: string; color: string; specialty: string; total: number; completed: number }[];
}

export function getDashboardStats(doctorId?: number | null): DashboardStats {
  const db = getDb();
  const now = new Date();
  const today = toISODate(now);
  const scoped = Boolean(doctorId);
  const scopeSql = scoped ? " AND a.doctor_id = ?" : "";
  const scopeParams: number[] = scoped ? [doctorId as number] : [];

  const counts: Record<AppointmentStatus, number> = { pending: 0, confirmed: 0, completed: 0, cancelled: 0 };
  const statusRows = db
    .prepare(`SELECT a.status, COUNT(*) AS c, COALESCE(SUM(d.fee), 0) AS revenue FROM appointments a JOIN doctors d ON d.id = a.doctor_id WHERE a.date = ?${scopeSql} GROUP BY a.status`)
    .all(today, ...scopeParams) as unknown as { status: AppointmentStatus; c: number; revenue: number }[];
  let expectedRevenue = 0;
  for (const r of statusRows) {
    counts[r.status] = r.c;
    if (r.status !== "cancelled") expectedRevenue += r.revenue;
  }
  const todayTotal = counts.pending + counts.confirmed + counts.completed + counts.cancelled;

  const monthStart = `${today.slice(0, 7)}-01`;
  const monthRow = db
    .prepare(`SELECT COUNT(DISTINCT a.patient_phone) AS c FROM appointments a WHERE a.date >= ? AND a.date <= ?${scopeSql}`)
    .get(monthStart, today, ...scopeParams) as unknown as { c: number };

  const weekStart = toISODate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6));
  const weekRows = db
    .prepare(
      `SELECT a.date, COUNT(*) AS total, SUM(CASE WHEN a.status = 'completed' THEN 1 ELSE 0 END) AS completed
       FROM appointments a WHERE a.date >= ? AND a.date <= ?${scopeSql} GROUP BY a.date`
    )
    .all(weekStart, today, ...scopeParams) as unknown as { date: string; total: number; completed: number }[];
  const weekMap = new Map(weekRows.map((r) => [r.date, r]));
  const week: DashboardStats["week"] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const iso = toISODate(d);
    const row = weekMap.get(iso);
    const label = i === 0 ? "اليوم" : new Intl.DateTimeFormat("ar-EG", { weekday: "short" }).format(d);
    week.push({ iso, label, total: row?.total ?? 0, completed: row?.completed ?? 0 });
  }

  const last30 = toISODate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29));
  const topSpecialties = plain<{ name: string; count: number }>(
    db
      .prepare(
        `SELECT s.name AS name, COUNT(*) AS count
         FROM appointments a JOIN doctors d ON d.id = a.doctor_id JOIN specialties s ON s.id = d.specialty_id
         WHERE a.date >= ? AND a.date <= ?${scopeSql} GROUP BY s.id ORDER BY count DESC LIMIT 5`
      )
      .all(last30, today, ...scopeParams)
  );

  const docRows = plain<DashboardStats["doctorsToday"][number]>(
    db
      .prepare(
        `SELECT d.id, d.name, d.color, s.name AS specialty,
                COUNT(a.id) AS total, COALESCE(SUM(CASE WHEN a.status = 'completed' THEN 1 ELSE 0 END), 0) AS completed
         FROM doctors d JOIN specialties s ON s.id = d.specialty_id
         LEFT JOIN appointments a ON a.doctor_id = d.id AND a.date = ?${scoped ? " AND d.id = ?" : ""}
         WHERE d.active = 1
         GROUP BY d.id ORDER BY total DESC, d.rating DESC`
      )
      .all(today, ...scopeParams)
  );

  return { today, counts, todayTotal, expectedRevenue, monthPatients: monthRow.c, week, topSpecialties, doctorsToday: docRows };
}

export function getDoctorByUserId(userId: number): number | null {
  const db = getDb();
  const row = db.prepare("SELECT doctor_id FROM users WHERE id = ?").get(userId) as unknown as { doctor_id: number | null } | undefined;
  return row?.doctor_id ?? null;
}

export function dateOffsetISO(days: number) {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
