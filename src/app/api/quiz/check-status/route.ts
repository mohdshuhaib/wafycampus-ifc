import { NextResponse } from "next/server";
import { findPaidQuizByEmailOrPhone, findQuizByOrderId, markQuizOrderPaid } from "@/lib/quizDb";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get("orderId")?.trim() || "";
    const email = searchParams.get("email")?.trim() || "";
    const whatsapp = searchParams.get("whatsapp")?.trim() || "";

    if (!orderId && (!email || !whatsapp)) {
      return NextResponse.json(
        { error: "Provide orderId or email and whatsapp to check payment status." },
        { status: 400 }
      );
    }

    if (orderId) {
      const existing = await findQuizByOrderId(orderId);
      if (existing && existing.paymentStatus === "paid") {
        return NextResponse.json({ paid: true, registration: existing });
      }

      // Query Razorpay Orders API directly to recover from network drops or back button press
      const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
      const keySecret = process.env.RAZORPAY_KEY_SECRET || "";

      if (keyId && keySecret) {
        const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
        const rzpRes = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}/payments`, {
          headers: { Authorization: `Basic ${auth}` },
          cache: "no-store",
        });

        if (rzpRes.ok) {
          const rzpData = await rzpRes.json();
          const items = Array.isArray(rzpData.items) ? rzpData.items : [];
          const successfulPayment = items.find(
            (p: { status?: string; id?: string }) =>
              p.status === "captured" || p.status === "authorized"
          );

          if (successfulPayment?.id) {
            const updated = await markQuizOrderPaid(orderId, successfulPayment.id);
            return NextResponse.json({
              paid: true,
              registration: updated || (await findQuizByOrderId(orderId)),
            });
          }
        }
      }

      return NextResponse.json({ paid: false, status: existing?.paymentStatus || "pending" });
    }

    const byContact = await findPaidQuizByEmailOrPhone(email, whatsapp);
    if (byContact) {
      return NextResponse.json({ paid: true, registration: byContact });
    }

    return NextResponse.json({ paid: false });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to check payment status.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
