import { NextResponse } from "next/server";
import { updateQuizNotifyOptIn } from "@/lib/quizDb";

export async function POST(req: Request) {
  try {
    const { loginId, optIn } = await req.json();
    if (!loginId) {
      return NextResponse.json({ error: "Missing loginId." }, { status: 400 });
    }
    await updateQuizNotifyOptIn(loginId, Boolean(optIn));
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to save notification preference.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
