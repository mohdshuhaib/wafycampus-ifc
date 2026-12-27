import crypto from "crypto";
import { NextResponse } from "next/server";
import { findEventByOrderId, markEventOrderPaid } from "@/lib/eventDb";
import { sendDigitalTicketEmail } from "@/lib/emailTicket";

export async function POST(req: Request) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: "Missing Razorpay verification fields." }, { status: 400 });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
    if (!keySecret) {
      return NextResponse.json({ error: "RAZORPAY_KEY_SECRET not configured." }, { status: 503 });
    }

    const expected = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuf = Buffer.from(String(razorpay_signature), "utf8");
    const expBuf = Buffer.from(expected, "utf8");

    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
    }

    const updated = await markEventOrderPaid(razorpay_order_id, razorpay_payment_id);
    const registration = updated || (await findEventByOrderId(razorpay_order_id));

    if (!registration) {
      return NextResponse.json({ error: "Registration record not found." }, { status: 404 });
    }

    const emailResult = await sendDigitalTicketEmail(registration);

    return NextResponse.json({
      success: true,
      registration,
      emailResult,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Payment verification failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
