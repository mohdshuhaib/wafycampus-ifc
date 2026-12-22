import crypto from "crypto";
import { NextResponse } from "next/server";
import { findQuizByOrderId, markQuizOrderPaid } from "@/lib/quizDb";

export async function POST(req: Request) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing Razorpay verification parameters." },
        { status: 400 }
      );
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
    if (!keySecret) {
      return NextResponse.json(
        { error: "RAZORPAY_KEY_SECRET is not configured on the server." },
        { status: 503 }
      );
    }

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuffer = Buffer.from(String(razorpay_signature), "utf8");
    const expectedBuffer = Buffer.from(expectedSignature, "utf8");

    const isValid =
      sigBuffer.length === expectedBuffer.length &&
      crypto.timingSafeEqual(sigBuffer, expectedBuffer);

    if (!isValid) {
      return NextResponse.json(
        { error: "Payment signature verification failed. Please contact support if amount was deducted." },
        { status: 400 }
      );
    }

    const updated = await markQuizOrderPaid(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    const registration = updated || (await findQuizByOrderId(razorpay_order_id));
    if (!registration) {
      return NextResponse.json(
        { error: "Order record not found after payment verification." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      registration,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Payment verification error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
