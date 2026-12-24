import fs from "fs";
import path from "path";

export interface QuizRegistration {
  id: string;
  name: string;
  dob: string;
  college: string;
  whatsapp: string;
  email: string;
  place: string;
  amount: number;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  paymentStatus: "pending" | "paid" | "failed";
  loginId: string;
  password: string;
  notifyOptIn?: boolean;
  createdAt?: string;
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const DB_FILE = path.join(process.cwd(), "src", "data", "serverDb.json");

function getLocalQuizStore(): QuizRegistration[] {
  try {
    if (fs.existsSync(DB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
      return Array.isArray(parsed.quizRegistrations) ? parsed.quizRegistrations : [];
    }
  } catch (e) {
    console.error("Error reading local quiz store:", e);
  }
  return [];
}

function saveLocalQuizStore(list: QuizRegistration[]) {
  try {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    let existing: Record<string, unknown> = {};
    if (fs.existsSync(DB_FILE)) {
      existing = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
    }
    existing.quizRegistrations = list;
    fs.writeFileSync(DB_FILE, JSON.stringify(existing, null, 2), "utf-8");
  } catch (e) {
    console.error("Error saving local quiz store:", e);
  }
}

export function extractBirthYear(dob: string): string {
  const match = dob.match(/(\d{4})/);
  return match ? match[1] : "2000";
}

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function generateLoginId(name: string, dob: string, existingIds: Set<string>): string {
  const year = extractBirthYear(dob);
  const firstWord = name.trim().toLowerCase().split(/\s+/)[0] || "user";
  const cleanName = firstWord.replace(/[^a-z0-9]/g, "") || "user";
  const base = `${cleanName}${year}`;
  if (!existingIds.has(base)) return base;
  let counter = 2;
  while (existingIds.has(`${base}${counter}`)) {
    counter++;
  }
  return `${base}${counter}`;
}

export function generatePassword(dob: string, whatsapp: string): string {
  const year = extractBirthYear(dob);
  const digits = normalizePhoneDigits(whatsapp);
  const last4 = digits.slice(-4).padStart(4, "0");
  return `${year}@${last4}`;
}

function mapSupabaseRow(r: Record<string, unknown>): QuizRegistration {
  return {
    id: String(r.id || ""),
    name: String(r.name || ""),
    dob: String(r.dob || ""),
    college: String(r.college || ""),
    whatsapp: String(r.whatsapp || ""),
    email: String(r.email || ""),
    place: String(r.place || ""),
    amount: Number(r.amount || 100),
    razorpayOrderId: String(r.razorpay_order_id || ""),
    razorpayPaymentId: r.razorpay_payment_id ? String(r.razorpay_payment_id) : undefined,
    razorpaySignature: r.razorpay_signature ? String(r.razorpay_signature) : undefined,
    paymentStatus: (r.payment_status as "pending" | "paid" | "failed") || "pending",
    loginId: String(r.login_id || ""),
    password: String(r.password || ""),
    notifyOptIn: Boolean(r.notify_opt_in),
    createdAt: r.created_at ? String(r.created_at) : undefined,
  };
}

export async function getQuizRegistrations(): Promise<QuizRegistration[]> {
  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/quiz_registrations?select=*&order=created_at.desc`, {
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
        cache: "no-store",
      });
      if (res.ok) {
        const rows = await res.json();
        return rows.map(mapSupabaseRow);
      }
    } catch (e) {
      console.error("Supabase getQuizRegistrations error:", e);
    }
  }
  return getLocalQuizStore();
}

export async function findQuizByOrderId(orderId: string): Promise<QuizRegistration | null> {
  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/quiz_registrations?razorpay_order_id=eq.${encodeURIComponent(orderId)}&limit=1`,
        {
          headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const rows = await res.json();
        if (rows.length > 0) return mapSupabaseRow(rows[0]);
      }
    } catch {}
  }
  return getLocalQuizStore().find((r) => r.razorpayOrderId === orderId) || null;
}

export async function findPaidQuizByEmailOrPhone(email: string, whatsapp: string): Promise<QuizRegistration | null> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanDigits = normalizePhoneDigits(whatsapp).slice(-10);
  const all = await getQuizRegistrations();
  return (
    all.find(
      (r) =>
        r.paymentStatus === "paid" &&
        (r.email.trim().toLowerCase() === cleanEmail ||
          (cleanDigits.length >= 10 && normalizePhoneDigits(r.whatsapp).slice(-10) === cleanDigits))
    ) || null
  );
}

export async function findQuizByCredentials(loginId: string, password: string): Promise<QuizRegistration | null> {
  const cleanId = loginId.trim().toLowerCase();
  const cleanPass = password.trim();
  const all = await getQuizRegistrations();
  return (
    all.find(
      (r) =>
        r.paymentStatus === "paid" &&
        r.loginId.trim().toLowerCase() === cleanId &&
        r.password === cleanPass
    ) || null
  );
}

export async function saveQuizRegistration(reg: QuizRegistration): Promise<void> {
  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/quiz_registrations`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          id: reg.id,
          name: reg.name,
          dob: reg.dob,
          college: reg.college,
          whatsapp: reg.whatsapp,
          email: reg.email,
          place: reg.place,
          amount: reg.amount,
          razorpay_order_id: reg.razorpayOrderId,
          razorpay_payment_id: reg.razorpayPaymentId || null,
          razorpay_signature: reg.razorpaySignature || null,
          payment_status: reg.paymentStatus,
          login_id: reg.loginId,
          password: reg.password,
          notify_opt_in: Boolean(reg.notifyOptIn),
        }),
      });
      if (!res.ok) {
        console.warn("Supabase saveQuizRegistration fallback to local store:", await res.text());
      }
    } catch (e) {
      console.warn("Supabase saveQuizRegistration exception:", e);
    }
  }
  const list = getLocalQuizStore();
  saveLocalQuizStore([reg, ...list.filter((item) => item.id !== reg.id)]);
}

export async function markQuizOrderPaid(
  orderId: string,
  paymentId: string,
  signature?: string
): Promise<QuizRegistration | null> {
  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      await fetch(
        `${SUPABASE_URL}/rest/v1/quiz_registrations?razorpay_order_id=eq.${encodeURIComponent(orderId)}`,
        {
          method: "PATCH",
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            payment_status: "paid",
            razorpay_payment_id: paymentId,
            razorpay_signature: signature || null,
          }),
        }
      );
    } catch (e) {
      console.warn("Supabase markQuizOrderPaid exception:", e);
    }
  }
  const list = getLocalQuizStore();
  let updated: QuizRegistration | null = null;
  const nextList = list.map((item) => {
    if (item.razorpayOrderId === orderId) {
      updated = {
        ...item,
        paymentStatus: "paid",
        razorpayPaymentId: paymentId,
        razorpaySignature: signature || item.razorpaySignature,
      };
      return updated;
    }
    return item;
  });
  saveLocalQuizStore(nextList);
  return updated || (await findQuizByOrderId(orderId));
}

export async function updateQuizNotifyOptIn(loginId: string, optIn: boolean): Promise<void> {
  const cleanId = loginId.trim().toLowerCase();
  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      await fetch(
        `${SUPABASE_URL}/rest/v1/quiz_registrations?login_id=eq.${encodeURIComponent(cleanId)}`,
        {
          method: "PATCH",
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ notify_opt_in: optIn }),
        }
      );
    } catch {}
  }
  const list = getLocalQuizStore();
  saveLocalQuizStore(
    list.map((item) =>
      item.loginId.trim().toLowerCase() === cleanId ? { ...item, notifyOptIn: optIn } : item
    )
  );
}

export async function deletePendingQuizOrder(orderId: string): Promise<void> {
  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      await fetch(
        `${SUPABASE_URL}/rest/v1/quiz_registrations?razorpay_order_id=eq.${encodeURIComponent(orderId)}&payment_status=neq.paid`,
        {
          method: "DELETE",
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
          },
        }
      );
    } catch (e) {
      console.warn("Supabase deletePendingQuizOrder exception:", e);
    }
  }
  const list = getLocalQuizStore();
  saveLocalQuizStore(
    list.filter((item) => !(item.razorpayOrderId === orderId && item.paymentStatus !== "paid"))
  );
}
