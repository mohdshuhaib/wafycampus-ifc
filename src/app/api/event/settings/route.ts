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
    const current = await getEventSettings();

    const paymentMode: EventPaymentMode =
      body.paymentMode !== undefined
        ? body.paymentMode === "gpay"
          ? "gpay"
          : "razorpay"
        : current.paymentMode;

    const gpayUpiId =
      body.gpayUpiId !== undefined ? String(body.gpayUpiId).trim() : current.gpayUpiId;
    const gpayName =
      body.gpayName !== undefined ? String(body.gpayName).trim() : current.gpayName;
    const eventLocked =
      body.eventLocked !== undefined ? Boolean(body.eventLocked) : Boolean(current.eventLocked);
    const quizLocked =
      body.quizLocked !== undefined ? Boolean(body.quizLocked) : Boolean(current.quizLocked);

    const updated = await updateEventSettings({
      paymentMode,
      gpayUpiId,
      gpayName,
      eventLocked,
      quizLocked,
    });
    return NextResponse.json({ success: true, settings: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update settings.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
