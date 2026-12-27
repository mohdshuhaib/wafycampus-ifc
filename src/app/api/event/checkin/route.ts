import { NextResponse } from "next/server";
import { checkInEventTicket } from "@/lib/eventDb";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rawCode = String(body.code || "").trim();
    if (!rawCode) {
      return NextResponse.json({ error: "No ticket code provided." }, { status: 400 });
    }

    // Support both raw Ticket ID ("IFC27-XXXXXX") and JSON QR payload
    let ticketId = rawCode;
    if (rawCode.startsWith("{")) {
      try {
        const parsed = JSON.parse(rawCode);
        if (parsed.ticketId) ticketId = String(parsed.ticketId);
      } catch {}
    }

    const result = await checkInEventTicket(ticketId);
    if (!result.found) {
      return NextResponse.json({ error: `Ticket "${ticketId}" not found.` }, { status: 404 });
    }

    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Check-in failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
