import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "whatsapp-recruiter-ai",
    time: new Date().toISOString(),
  });
}
