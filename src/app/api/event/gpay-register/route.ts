import { NextResponse } from "next/server";
import {
  calculateTicketAmount,
  generateTicketId,
  getEventSettings,
  saveEventRegistration,
  type EventDays,
  type EventPassType,
  type EventRegistration,
} from "@/lib/eventDb";
import { sendDigitalTicketEmail } from "@/lib/emailTicket";

export async function POST(req: Request) {
  try {
    const settings = await getEventSettings();
    if (settings.eventLocked) {
      return NextResponse.json(
        { error: "Event registration is currently closed and locked by the administrator." },
        { status: 403 }
      );
    }
    const body = await req.json();
    const passType: EventPassType = body.passType === "professional" ? "professional" : "student";
    const days: EventDays = Number(body.days) === 2 ? 2 : 1;
    const selectedDate =
      days === 2
        ? "30 - 31 January 2027"
        : body.selectedDate === "31 January 2027"
        ? "31 January 2027"
        : "30 January 2027";

    const fullName = String(body.fullName || "").trim();
    const mobile = String(body.mobile || "").trim();
    const email = String(body.email || "").trim();
    const institutionOrOccupation = String(body.institutionOrOccupation || "").trim();
    const course = String(body.course || "").trim();
    const studentIdImage = body.studentIdImage ? String(body.studentIdImage) : undefined;
    const accommodationRequired = Boolean(body.accommodationRequired);
    const gender = body.gender === "Female" ? "Female" : "Male";
    const gpayTransactionId = String(body.gpayTransactionId || "").trim();

    if (!fullName || !mobile || !email || !institutionOrOccupation) {
      return NextResponse.json({ error: "All required fields must be filled." }, { status: 400 });
    }
    if (mobile.replace(/\D/g, "").length < 10) {
      return NextResponse.json({ error: "Please enter a valid 10-digit mobile number." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (passType === "student") {
      if (!course || !studentIdImage) {
        return NextResponse.json(
          { error: "Course and Student ID card upload are required for Student Pass." },
          { status: 400 }
        );
      }
    }
    if (!gpayTransactionId || gpayTransactionId.length < 4) {
      return NextResponse.json(
        { error: "Please enter a valid GPay / UPI Transaction ID." },
        { status: 400 }
      );
    }

    const amount = calculateTicketAmount(passType, days);
    const ticketId = generateTicketId();

    const reg: EventRegistration = {
      id: `evt-${Date.now()}`,
      ticketId,
      passType,
      days,
      selectedDate,
      amount,
      fullName,
      mobile,
      email,
      institutionOrOccupation,
      course: passType === "student" ? course : undefined,
      studentIdImage: passType === "student" ? studentIdImage : undefined,
      accommodationRequired,
      gender,
      paymentMethod: "gpay",
      paymentStatus: "paid",
      gpayTransactionId,
      checkedIn: false,
      emailSent: false,
      createdAt: new Date().toISOString(),
    };

    await saveEventRegistration(reg);
    const emailResult = await sendDigitalTicketEmail(reg);

    return NextResponse.json({
      success: true,
      registration: reg,
      emailResult,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to save GPay registration.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
