import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    return NextResponse.json({ success: true, data: [] });
  } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
}
