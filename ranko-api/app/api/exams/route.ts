import { NextRequest, NextResponse } from "next/server";
import { listExams } from "@/src/modules/academic/service";

export async function GET(request: NextRequest) {
  try {
    const exams = await listExams();
    return NextResponse.json({ success: true, exams });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to list exams" }, { status: 500 });
  }
}
