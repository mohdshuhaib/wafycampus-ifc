import { NextResponse } from "next/server";
import { findEventByOrderId, markEventOrderPaid } from "@/lib/eventDb";
import { sendDigitalTicketEmail } from "@/lib/emailTicket";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get("orderId")?.trim() || "";
    if (!orderId) {
      return NextResponse.json({ error: "Missing orderId." }, { status: 400 });
    }

    const existing = await findEventByOrderId(orderId);
    if (existing && existing.paymentStatus === "paid") {
      return NextResponse.json({ paid: true, registration: existing });
    }

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";

    if (keyId && keySecret) {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const rzpRes = await fetch(
        `https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}/payments`,
        { headers: { Authorization: `Basic ${auth}` }, cache: "no-store" }
      );
      if (rzpRes.ok) {
        const rzpData = await rzpRes.json();
        const items = Array.isArray(rzpData.items) ? rzpData.items : [];
        const paidItem = items.find(
          (p: { status?: string; id?: string }) =>
            p.status === "captured" || p.status === "authorized"
        );
        if (paidItem?.id) {
          const updated = await markEventOrderPaid(orderId, paidItem.id);
          const reg = updated || (await findEventByOrderId(orderId));
          if (reg && !reg.emailSent) {
            await sendDigitalTicketEmail(reg);
          }
          return NextResponse.json({ paid: true, registration: reg });
        }
      }
    }

    return NextResponse.json({ paid: false, status: existing?.paymentStatus || "pending" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to check payment status.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
