import { NextResponse } from "next/server";
import { findQuizByCredentials } from "@/lib/quizDb";

export async function POST(req: Request) {
  try {
    const { loginId, password } = await req.json();
    if (!loginId || !password) {
      return NextResponse.json(
        { error: "Login ID and Password are required." },
        { status: 400 }
      );
    }

    const participant = await findQuizByCredentials(loginId, password);
    if (!participant) {
      return NextResponse.json(
        { error: "Invalid Login ID or Password, or payment not verified yet." },
        { status: 401 }
      );
    }

    return NextResponse.json({ success: true, participant });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Login failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
