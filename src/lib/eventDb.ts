import fs from "fs";
import path from "path";

export type EventPassType = "student" | "professional";
export type EventDays = 1 | 2;
export type EventPaymentMode = "razorpay" | "gpay";

export interface EventSettings {
  paymentMode: EventPaymentMode;
  gpayUpiId: string;
  gpayName: string;
  eventLocked?: boolean;
  quizLocked?: boolean;
}

export interface EventRegistration {
  id: string;
  ticketId: string;
  passType: EventPassType;
  days: EventDays;
  selectedDate: string;
  amount: number;
  fullName: string;
  mobile: string;
  email: string;
  institutionOrOccupation: string;
  course?: string;
  studentIdImage?: string;
  accommodationRequired: boolean;
  gender: "Male" | "Female";
  paymentMethod: EventPaymentMode;
  paymentStatus: "pending" | "paid" | "failed";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  gpayTransactionId?: string;
  checkedIn: boolean;
  checkedInAt?: string;
  emailSent?: boolean;
  createdAt?: string;
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const DB_FILE = path.join(process.cwd(), "src", "data", "serverDb.json");

const DEFAULT_SETTINGS: EventSettings = {
  paymentMode: "razorpay",
  gpayUpiId: "ifcwafycampus@okicici",
  gpayName: "IFC Wafy Campus Kalikavu",
  eventLocked: false,
  quizLocked: false,
};

export function calculateTicketAmount(passType: EventPassType, days: EventDays): number {
  if (passType === "student") {
    return days === 1 ? 149 : 249;
  }
  return days === 1 ? 249 : 349;
}

export function generateTicketId(): string {
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `IFC27-${random}`;
}

function readLocalFile(): Record<string, unknown> {
  try {
    if (fs.existsSync(DB_FILE)) {
      return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
    }
  } catch (e) {
    console.error("Error reading serverDb.json:", e);
  }
  return {};
}

function writeLocalFile(data: Record<string, unknown>) {
  try {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (e) {
    console.error("Error writing serverDb.json:", e);
  }
}

function getLocalEventRegistrations(): EventRegistration[] {
  const data = readLocalFile();
  return Array.isArray(data.eventRegistrations) ? (data.eventRegistrations as EventRegistration[]) : [];
}

function saveLocalEventRegistrations(list: EventRegistration[]) {
  const data = readLocalFile();
  data.eventRegistrations = list;
  writeLocalFile(data);
}

function mapSupabaseEventRow(r: Record<string, unknown>): EventRegistration {
  return {
    id: String(r.id || ""),
    ticketId: String(r.ticket_id || ""),
    passType: (r.pass_type as EventPassType) || "student",
    days: Number(r.days) === 2 ? 2 : 1,
    selectedDate: String(r.selected_date || ""),
    amount: Number(r.amount || 149),
    fullName: String(r.full_name || ""),
    mobile: String(r.mobile || ""),
    email: String(r.email || ""),
    institutionOrOccupation: String(r.institution_or_occupation || ""),
    course: r.course ? String(r.course) : undefined,
    studentIdImage: r.student_id_image ? String(r.student_id_image) : undefined,
    accommodationRequired: Boolean(r.accommodation_required),
    gender: (r.gender as "Male" | "Female") || "Male",
    paymentMethod: (r.payment_method as EventPaymentMode) || "razorpay",
    paymentStatus: (r.payment_status as "pending" | "paid" | "failed") || "pending",
    razorpayOrderId: r.razorpay_order_id ? String(r.razorpay_order_id) : undefined,
    razorpayPaymentId: r.razorpay_payment_id ? String(r.razorpay_payment_id) : undefined,
    gpayTransactionId: r.gpay_transaction_id ? String(r.gpay_transaction_id) : undefined,
    checkedIn: Boolean(r.checked_in),
    checkedInAt: r.checked_in_at ? String(r.checked_in_at) : undefined,
    emailSent: Boolean(r.email_sent),
    createdAt: r.created_at ? String(r.created_at) : undefined,
  };
}

// ---------------- EVENT SETTINGS ----------------
export async function getEventSettings(): Promise<EventSettings> {
  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/event_settings?id=eq.default&limit=1`, {
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
        cache: "no-store",
      });
      if (res.ok) {
        const rows = await res.json();
        if (rows.length > 0) {
          return {
            paymentMode: (rows[0].payment_mode as EventPaymentMode) || "razorpay",
            gpayUpiId: String(rows[0].gpay_upi_id || DEFAULT_SETTINGS.gpayUpiId),
            gpayName: String(rows[0].gpay_name || DEFAULT_SETTINGS.gpayName),
            eventLocked: Boolean(rows[0].event_locked),
            quizLocked: Boolean(rows[0].quiz_locked),
          };
        }
      }
    } catch {}
  }
  const data = readLocalFile();
  return (data.eventSettings as EventSettings) || DEFAULT_SETTINGS;
}

export async function updateEventSettings(settings: EventSettings): Promise<EventSettings> {
  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/event_settings`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates",
        },
        body: JSON.stringify({
          id: "default",
          payment_mode: settings.paymentMode,
          gpay_upi_id: settings.gpayUpiId,
          gpay_name: settings.gpayName,
          event_locked: Boolean(settings.eventLocked),
          quiz_locked: Boolean(settings.quizLocked),
        }),
      });
    } catch {}
  }
  const data = readLocalFile();
  data.eventSettings = settings;
  writeLocalFile(data);
  return settings;
}

// ---------------- EVENT REGISTRATIONS ----------------
export async function getEventRegistrations(): Promise<EventRegistration[]> {
  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/event_registrations?select=*&order=created_at.desc`, {
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
        cache: "no-store",
      });
      if (res.ok) {
        const rows = await res.json();
        return rows.map(mapSupabaseEventRow);
      }
    } catch (e) {
      console.error("Supabase getEventRegistrations error:", e);
    }
  }
  return getLocalEventRegistrations();
}

export async function findEventByOrderId(orderId: string): Promise<EventRegistration | null> {
  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/event_registrations?razorpay_order_id=eq.${encodeURIComponent(orderId)}&limit=1`,
        {
          headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const rows = await res.json();
        if (rows.length > 0) return mapSupabaseEventRow(rows[0]);
      }
    } catch {}
  }
  return getLocalEventRegistrations().find((r) => r.razorpayOrderId === orderId) || null;
}

export async function findEventByTicketId(ticketId: string): Promise<EventRegistration | null> {
  const cleanTicket = ticketId.trim().toUpperCase();
  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/event_registrations?ticket_id=eq.${encodeURIComponent(cleanTicket)}&limit=1`,
        {
          headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const rows = await res.json();
        if (rows.length > 0) return mapSupabaseEventRow(rows[0]);
      }
    } catch {}
  }
  return getLocalEventRegistrations().find((r) => r.ticketId.toUpperCase() === cleanTicket) || null;
}

export async function saveEventRegistration(reg: EventRegistration): Promise<void> {
  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/event_registrations`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          id: reg.id,
          ticket_id: reg.ticketId,
          pass_type: reg.passType,
          days: reg.days,
          selected_date: reg.selectedDate,
          amount: reg.amount,
          full_name: reg.fullName,
          mobile: reg.mobile,
          email: reg.email,
          institution_or_occupation: reg.institutionOrOccupation,
          course: reg.course || null,
          student_id_image: reg.studentIdImage || null,
          accommodation_required: reg.accommodationRequired,
          gender: reg.gender,
          payment_method: reg.paymentMethod,
          payment_status: reg.paymentStatus,
          razorpay_order_id: reg.razorpayOrderId || null,
          razorpay_payment_id: reg.razorpayPaymentId || null,
          gpay_transaction_id: reg.gpayTransactionId || null,
          checked_in: reg.checkedIn,
          checked_in_at: reg.checkedInAt || null,
          email_sent: Boolean(reg.emailSent),
        }),
      });
      if (!res.ok) {
        console.warn("Supabase saveEventRegistration fallback:", await res.text());
      }
    } catch (e) {
      console.warn("Supabase saveEventRegistration exception:", e);
    }
  }
  const list = getLocalEventRegistrations();
  saveLocalEventRegistrations([reg, ...list.filter((item) => item.id !== reg.id)]);
}

export async function markEventOrderPaid(
  orderId: string,
  paymentId: string
): Promise<EventRegistration | null> {
  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      await fetch(
        `${SUPABASE_URL}/rest/v1/event_registrations?razorpay_order_id=eq.${encodeURIComponent(orderId)}`,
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
          }),
        }
      );
    } catch {}
  }
  const list = getLocalEventRegistrations();
  let updated: EventRegistration | null = null;
  const nextList = list.map((item) => {
    if (item.razorpayOrderId === orderId) {
      updated = {
        ...item,
        paymentStatus: "paid",
        razorpayPaymentId: paymentId,
      };
      return updated;
    }
    return item;
  });
  saveLocalEventRegistrations(nextList);
  return updated || (await findEventByOrderId(orderId));
}

export async function deletePendingEventOrder(orderId: string): Promise<void> {
  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      await fetch(
        `${SUPABASE_URL}/rest/v1/event_registrations?razorpay_order_id=eq.${encodeURIComponent(orderId)}&payment_status=neq.paid`,
        {
          method: "DELETE",
          headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
        }
      );
    } catch {}
  }
  const list = getLocalEventRegistrations();
  saveLocalEventRegistrations(
    list.filter((item) => !(item.razorpayOrderId === orderId && item.paymentStatus !== "paid"))
  );
}

export async function markEventEmailSent(ticketId: string): Promise<void> {
  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      await fetch(
        `${SUPABASE_URL}/rest/v1/event_registrations?ticket_id=eq.${encodeURIComponent(ticketId)}`,
        {
          method: "PATCH",
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email_sent: true }),
        }
      );
    } catch {}
  }
  const list = getLocalEventRegistrations();
  saveLocalEventRegistrations(
    list.map((item) => (item.ticketId === ticketId ? { ...item, emailSent: true } : item))
  );
}

export async function checkInEventTicket(ticketId: string): Promise<{
  found: boolean;
  alreadyCheckedIn: boolean;
  unpaid: boolean;
  registration?: EventRegistration;
}> {
  const existing = await findEventByTicketId(ticketId);
  if (!existing) {
    return { found: false, alreadyCheckedIn: false, unpaid: false };
  }
  if (existing.paymentStatus !== "paid") {
    return { found: true, alreadyCheckedIn: false, unpaid: true, registration: existing };
  }
  if (existing.checkedIn) {
    return { found: true, alreadyCheckedIn: true, unpaid: false, registration: existing };
  }

  const now = new Date().toISOString();
  if (SUPABASE_URL && SUPABASE_KEY) {
    try {
      await fetch(
        `${SUPABASE_URL}/rest/v1/event_registrations?ticket_id=eq.${encodeURIComponent(existing.ticketId)}`,
        {
          method: "PATCH",
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ checked_in: true, checked_in_at: now }),
        }
      );
    } catch {}
  }

  const list = getLocalEventRegistrations();
  let updated: EventRegistration = { ...existing, checkedIn: true, checkedInAt: now };
  saveLocalEventRegistrations(
    list.map((item) => {
      if (item.ticketId === existing.ticketId) {
        updated = { ...item, checkedIn: true, checkedInAt: now };
        return updated;
      }
      return item;
    })
  );

  return { found: true, alreadyCheckedIn: false, unpaid: false, registration: updated };
}
