import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getSystemStats } from "@/src/modules/admin/service";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ['admin']);
    const stats = await getSystemStats();
    return NextResponse.json({ success: true, stats });
  } catch (error: any) {
    const status = error.message === "Unauthorized" || error.message === "Forbidden" ? 401 : 500;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
