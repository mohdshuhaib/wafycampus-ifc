import { NextResponse } from "next/server";
import { getEventSettings, updateEventSettings, type EventPaymentMode } from "@/lib/eventDb";

export async function GET() {
  try {
    const settings = await getEventSettings();
    return NextResponse.json(settings);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load settings.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const paymentMode: EventPaymentMode = body.paymentMode === "gpay" ? "gpay" : "razorpay";
    const gpayUpiId = String(body.gpayUpiId || "ifcwafycampus@okicici").trim();
    const gpayName = String(body.gpayName || "IFC Wafy Campus Kalikavu").trim();

    const updated = await updateEventSettings({
      paymentMode,
      gpayUpiId,
      gpayName,
    });
    return NextResponse.json({ success: true, settings: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update settings.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
