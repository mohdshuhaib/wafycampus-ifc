import { NextResponse } from "next/server";
import { getEventSettings } from "@/lib/eventDb";
import {
  findPaidQuizByEmailOrPhone,
  generateLoginId,
  generatePassword,
  getQuizRegistrations,
  normalizePhoneDigits,
  saveQuizRegistration,
} from "@/lib/quizDb";

export async function POST(req: Request) {
  try {
    const settings = await getEventSettings();
    if (settings.quizLocked) {
      return NextResponse.json(
        { error: "Quiz registration is currently closed and locked by the administrator." },
        { status: 403 }
      );
    }
    const body = await req.json();
    const name = String(body.name || "").trim();
    const dob = String(body.dob || "").trim();
    const college = String(body.college || "").trim();
    const whatsapp = String(body.whatsapp || "").trim();
    const email = String(body.email || "").trim();
    const place = String(body.place || "").trim();

    if (!name || !dob || !college || !whatsapp || !email || !place) {
      return NextResponse.json({ error: "All fields are required." }, { status: 400 });
    }

    const phoneDigits = normalizePhoneDigits(whatsapp);
    if (phoneDigits.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit WhatsApp number." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    // Prevent duplicate payment for the same participant
    const existingPaid = await findPaidQuizByEmailOrPhone(email, whatsapp);
    if (existingPaid) {
      return NextResponse.json({
        alreadyPaid: true,
        registration: existingPaid,
        message: "You have already completed Quiz Registration!",
      });
    }

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";

    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          error:
            "Razorpay keys are not configured yet. Please add RAZORPAY_KEY_ID, NEXT_PUBLIC_RAZORPAY_KEY_ID, and RAZORPAY_KEY_SECRET to .env.local.",
        },
        { status: 503 }
      );
    }

    // Create Razorpay order for ₹100 (10000 paise)
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const receiptId = `quiz_${Date.now()}`;
    const orderRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: 10000,
        currency: "INR",
        receipt: receiptId,
        notes: {
          name,
          dob,
          college,
          whatsapp,
          email,
          place,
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

    // Pre-generate unique Login ID & Password for this order
    const allRegs = await getQuizRegistrations();
    const existingLoginIds = new Set(allRegs.map((r) => r.loginId.toLowerCase()));
    const loginId = generateLoginId(name, dob, existingLoginIds);
    const password = generatePassword(dob, whatsapp);

    await saveQuizRegistration({
      id: `quiz-${Date.now()}`,
      name,
      dob,
      college,
      whatsapp,
      email,
      place,
      amount: 100,
      razorpayOrderId: orderData.id,
      paymentStatus: "pending",
      loginId,
      password,
      notifyOptIn: false,
    });

    return NextResponse.json({
      orderId: orderData.id,
      amount: orderData.amount,
      currency: orderData.currency,
      keyId,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create payment order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
