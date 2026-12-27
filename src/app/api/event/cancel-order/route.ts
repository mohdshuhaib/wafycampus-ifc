import { NextResponse } from "next/server";
import { deletePendingEventOrder, findEventByOrderId, markEventOrderPaid } from "@/lib/eventDb";

export async function POST(req: Request) {
  try {
    const { orderId } = await req.json();
    if (!orderId) {
      return NextResponse.json({ error: "Missing orderId." }, { status: 400 });
    }

    const existing = await findEventByOrderId(orderId);
    if (existing && existing.paymentStatus === "paid") {
      return NextResponse.json({ deleted: false, paid: true, registration: existing });
    }

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";

    if (keyId && keySecret) {
      try {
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
            return NextResponse.json({
              deleted: false,
              paid: true,
              registration: updated || (await findEventByOrderId(orderId)),
            });
          }
        }
      } catch {}
    }

    await deletePendingEventOrder(orderId);
    return NextResponse.json({ deleted: true, paid: false });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to cancel pending order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
