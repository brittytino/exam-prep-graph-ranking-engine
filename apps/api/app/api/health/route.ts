import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "ranko-api",
    timestamp: new Date().toISOString()
  });
}
