import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { generateSlots, dayOfWeekFromISO, timeToMin, pad2 } from "./slots";

const globalForDb = globalThis as unknown as { __mawaidDb?: DatabaseSync };

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const calc = crypto.scryptSync(password, salt, 32);
  const orig = Buffer.from(hash, "hex");
  return calc.length === orig.length && crypto.timingSafeEqual(calc, orig);
}

function addDays(base: Date, offset: number) {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset);
}

function toISO(d: Date) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const SPECIALTIES = [
  { id: 1, name: "طب الأسنان", slug: "asnan", description: "زراعة وتجميل وتقويم وعلاج جذور" },
  { id: 2, name: "الجلدية والتجميل", slug: "jildia", description: "علاجات البشرة والشعر والليزر" },
  { id: 3, name: "طب الأطفال", slug: "atfal", description: "متابعة النمو والتطعيمات وحديثي الولادة" },
  { id: 4, name: "طب العيون", slug: "oyoun", description: "فحص النظر والشبكية وتصحيح الإبصار" },
  { id: 5, name: "الباطنة والسكر", slug: "batna", description: "متابعة الضغط والسكر وأمراض الجهاز الهضمي" },
  { id: 6, name: "جراحة العظام", slug: "azam", description: "المناظير والإصابات ومشاكل العمود الفقري" },
];

/** name, specialty_id, title, fee, branch, start, end, slot, work_days, rating, reviews, years, color */
const DOCTORS: [string, number, string, number, string, string, string, number, string, number, number, number, string][] = [
  ["د. أحمد حسن", 1, "استشاري زراعة وتجميل الأسنان", 350, "فرع المعادي", "10:00", "18:00", 30, "0,1,2,3,4,6", 4.9, 214, 12, "teal"],
  ["د. منى عبد الرحمن", 1, "أخصائية علاج جذور وتقويم", 300, "فرع مدينة نصر", "12:00", "20:00", 30, "0,1,2,3,4,6", 4.8, 143, 8, "rose"],
  ["د. كريم مصطفى", 2, "استشاري الجلدية والتجميل بالليزر", 400, "فرع المعادي", "11:00", "19:00", 30, "0,1,3,4,6", 4.9, 187, 14, "amber"],
  ["د. سارة الشاذلي", 3, "استشارية طب الأطفال وحديثي الولادة", 250, "فرع مدينة نصر", "10:00", "17:00", 30, "0,1,2,3,4,6", 4.9, 265, 10, "sky"],
  ["د. طارق فؤاد", 4, "استشاري جراحة الشبكية والليزر", 450, "فرع أكتوبر", "10:00", "16:00", 30, "1,2,3,4,6", 4.8, 98, 16, "indigo"],
  ["د. هبة ناصر", 5, "أخصائية الباطنة والسكر والضغط", 300, "فرع أكتوبر", "12:00", "20:00", 30, "0,1,2,4,6", 4.7, 121, 9, "emerald"],
  ["د. عمرو صلاح", 6, "استشاري جراحة العظام والمناظير", 400, "فرع المعادي", "11:00", "18:00", 30, "0,2,3,4,6", 4.8, 156, 15, "slate"],
  ["د. ليلى إبراهيم", 2, "أخصائية الأمراض الجلدية والشعر", 280, "فرع مدينة نصر", "10:00", "17:00", 30, "1,2,3,4,6", 4.8, 74, 7, "fuchsia"],
];

const USERS: { name: string; email: string; role: string; doctor_id: number | null }[] = [
  { name: "مدير النظام", email: "admin@mawaid.demo", role: "admin", doctor_id: null },
  { name: "نهى محمود — الاستقبال", email: "reception@mawaid.demo", role: "reception", doctor_id: null },
  { name: "د. أحمد حسن", email: "ahmed@mawaid.demo", role: "doctor", doctor_id: 1 },
  { name: "د. منى عبد الرحمن", email: "mona@mawaid.demo", role: "doctor", doctor_id: 2 },
  { name: "د. كريم مصطفى", email: "karim@mawaid.demo", role: "doctor", doctor_id: 3 },
];

const FIRST_NAMES = ["محمد", "أحمد", "محمود", "مصطفى", "عمر", "خالد", "يوسف", "إبراهيم", "كريم", "حسن", "علي", "مريم", "فاطمة", "نورهان", "سلمى", "منة", "ندى", "دعاء", "ريم", "هاجر", "شيماء", "ياسمين", "آية", "سلمى"];
const LAST_NAMES = ["عبد الله", "السيد", "حسن", "مصطفى", "إبراهيم", "عبد العزيز", "فؤاد", "رمضان", "الشربيني", "الغندور", "سالم", "الشامي", "بدوي", "الجندي", "سليمان"];
const PHONE_PREFIX = ["010", "011", "012", "015"];

function createSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS specialties (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS doctors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      specialty_id INTEGER NOT NULL REFERENCES specialties(id),
      title TEXT NOT NULL,
      fee INTEGER NOT NULL,
      branch TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      slot_minutes INTEGER NOT NULL DEFAULT 30,
      work_days TEXT NOT NULL,
      rating REAL NOT NULL DEFAULT 4.8,
      reviews INTEGER NOT NULL DEFAULT 0,
      experience_years INTEGER NOT NULL DEFAULT 5,
      color TEXT NOT NULL DEFAULT 'teal',
      active INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      doctor_id INTEGER
    );
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      doctor_id INTEGER NOT NULL REFERENCES doctors(id),
      patient_name TEXT NOT NULL,
      patient_phone TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed',
      notes TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_appointments_doctor_date ON appointments(doctor_id, date);
    CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(date);
    CREATE INDEX IF NOT EXISTS idx_appointments_phone ON appointments(patient_phone);
  `);
}

function seed(db: DatabaseSync) {
  const existing = db.prepare("SELECT COUNT(*) AS c FROM doctors").get() as { c: number };
  if (existing.c > 0) return;

  const rnd = makeRng(20261229);
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rnd() * arr.length)];

  db.exec("BEGIN");
  try {
    const insSpec = db.prepare("INSERT INTO specialties (id, name, slug, description) VALUES (?, ?, ?, ?)");
    for (const s of SPECIALTIES) insSpec.run(s.id, s.name, s.slug, s.description);

    const insDoc = db.prepare(
      `INSERT INTO doctors (name, specialty_id, title, fee, branch, start_time, end_time, slot_minutes, work_days, rating, reviews, experience_years, color, active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
    );
    const docIds: number[] = [];
    for (const d of DOCTORS) {
      const r = insDoc.run(d[0], d[1], d[2], d[3], d[4], d[5], d[6], d[7], d[8], d[9], d[10], d[11], d[12]);
      docIds.push(Number(r.lastInsertRowid));
    }

    const insUser = db.prepare("INSERT INTO users (name, email, password_hash, role, doctor_id) VALUES (?, ?, ?, ?, ?)");
    const demoHash = hashPassword("demo1234");
    for (const u of USERS) insUser.run(u.name, u.email, demoHash, u.role, u.doctor_id);

    const insAppt = db.prepare(
      `INSERT INTO appointments (code, doctor_id, patient_name, patient_phone, date, time, status, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const today = new Date();
    const todayIso = toISO(today);
    const nowMinutes = today.getHours() * 60 + today.getMinutes();
    const usedCodes = new Set<string>();
    const usedSlots = new Set<string>();
    const newCode = () => {
      let c = "";
      do {
        c = `MW-${10000 + Math.floor(rnd() * 90000)}`;
      } while (usedCodes.has(c));
      usedCodes.add(c);
      return c;
    };
    const newPhone = () => `${pick(PHONE_PREFIX)}${String(Math.floor(rnd() * 1e8)).padStart(8, "0")}`;
    const followUps = ["متابعة بعد جلسة العلاج", "مراجعة نتائج التحاليل", "جلسة متابعة", "تطعيم دوري", "تجديد روشتة"];

    for (let di = 0; di < DOCTORS.length; di++) {
      const doc = DOCTORS[di];
      const doctorId = di + 1;
      const slots = generateSlots(doc[5], doc[6], doc[7]);
      const workDays = doc[8].split(",");

      for (let offset = -12; offset <= 16; offset++) {
        const iso = toISO(addDays(today, offset));
        if (!workDays.includes(String(dayOfWeekFromISO(iso)))) continue;
        const count = 1 + Math.floor(rnd() * 3); // 1..3 appointments per working day
        for (let k = 0; k < count; k++) {
          const time = pick(slots);
          const key = `${doctorId}|${iso}|${time}`;
          if (usedSlots.has(key)) continue;
          usedSlots.add(key);

          let status: string;
          let notes: string | null = null;
          const r = rnd();
          if (offset < 0) {
            status = r < 0.84 ? "completed" : "cancelled";
            if (status === "completed" && rnd() < 0.3) notes = pick(followUps);
          } else if (offset === 0) {
            if (timeToMin(time) < nowMinutes - 10) {
              status = r < 0.86 ? "completed" : "cancelled";
            } else {
              status = r < 0.58 ? "confirmed" : r < 0.86 ? "pending" : r < 0.94 ? "confirmed" : "cancelled";
            }
            if (status === "cancelled") notes = "اعتذر المريض عن الموعد";
          } else if (offset <= 3) {
            status = r < 0.68 ? "confirmed" : r < 0.95 ? "pending" : "cancelled";
          } else {
            status = r < 0.8 ? "confirmed" : r < 0.96 ? "pending" : "cancelled";
          }

          const createdDay = addDays(today, offset - (1 + Math.floor(rnd() * 2)));
          const createdAt = `${toISO(createdDay)} ${pad2(9 + Math.floor(rnd() * 9))}:${pad2(Math.floor(rnd() * 60))}`;
          insAppt.run(
            newCode(),
            doctorId,
            `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
            newPhone(),
            iso,
            time,
            status,
            notes,
            createdAt
          );
        }
      }
    }

    // Make sure "today" always has enough confirmed + pending appointments to look alive on the dashboard.
    const ensureToday = (status: string, minCount: number) => {
      const c = (db.prepare("SELECT COUNT(*) AS c FROM appointments WHERE date = ? AND status = ?").get(todayIso, status) as { c: number }).c;
      if (c < minCount) {
        db.prepare(
          `UPDATE appointments SET status = ? WHERE id IN (
             SELECT id FROM appointments WHERE date = ? AND status = 'confirmed' ORDER BY time DESC LIMIT ?
           )`
        ).run(status, todayIso, minCount - c);
      }
    };
    ensureToday("pending", 3);
    ensureToday("confirmed", 5);

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function getDb(): DatabaseSync {
  if (globalForDb.__mawaidDb) return globalForDb.__mawaidDb;
  const dbPath = process.env.MAWAID_DB || path.join(process.cwd(), "data", "mawaid.db");
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  createSchema(db);
  seed(db);
  globalForDb.__mawaidDb = db;
  return db;
}
