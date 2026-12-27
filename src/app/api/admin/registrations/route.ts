import { NextResponse } from "next/server";
import { getEventRegistrations, getEventSettings } from "@/lib/eventDb";
import { getQuizRegistrations } from "@/lib/quizDb";

export async function GET() {
  try {
    const [eventRegistrations, quizRegistrations, eventSettings] = await Promise.all([
      getEventRegistrations(),
      getQuizRegistrations(),
      getEventSettings(),
    ]);
    return NextResponse.json({
      eventRegistrations,
      quizRegistrations,
      eventSettings,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load registrations.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
