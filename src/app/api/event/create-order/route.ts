import { NextResponse } from "next/server";
import {
  calculateTicketAmount,
  generateTicketId,
  getEventSettings,
  saveEventRegistration,
  type EventDays,
  type EventPassType,
} from "@/lib/eventDb";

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
      if (!course) {
        return NextResponse.json({ error: "Course is required for Student Pass." }, { status: 400 });
      }
      if (!studentIdImage) {
        return NextResponse.json(
          { error: "Student ID card upload is required for Student Pass." },
          { status: 400 }
        );
      }
    }

    const amount = calculateTicketAmount(passType, days);
    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";

    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          error:
            "Razorpay keys are not configured yet. Please add RAZORPAY_KEY_ID, NEXT_PUBLIC_RAZORPAY_KEY_ID, and RAZORPAY_KEY_SECRET to .env.local (or switch payment mode to Normal GPay in Admin Panel).",
        },
        { status: 503 }
      );
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const orderRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amount * 100,
        currency: "INR",
        receipt: `ifc_${Date.now()}`,
        notes: {
          fullName,
          mobile,
          email,
          passType,
          days: String(days),
          selectedDate,
        },
      }),
    });

    const orderData = await orderRes.json();
    if (!orderRes.ok || !orderData.id) {
      return NextResponse.json(
        { error: orderData?.error?.description || "Failed to initiate Razorpay order." },
        { status: 502 }
      );
    }

    const ticketId = generateTicketId();

    await saveEventRegistration({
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
      paymentMethod: "razorpay",
      paymentStatus: "pending",
      razorpayOrderId: orderData.id,
      checkedIn: false,
      emailSent: false,
    });

    return NextResponse.json({
      orderId: orderData.id,
      amount: orderData.amount,
      currency: orderData.currency,
      keyId,
      ticketId,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create event order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
