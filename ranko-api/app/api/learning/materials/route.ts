import { NextRequest, NextResponse } from "next/server";
import { listMaterials } from "@/src/modules/learning/service";

export async function GET(request: NextRequest) {
  try {
    const topicId = request.nextUrl.searchParams.get('topicId') || undefined;
    const examId = request.nextUrl.searchParams.get('examId') || undefined;

    const materials = await listMaterials(topicId, examId);
    
    return NextResponse.json({ success: true, materials });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to list materials" }, { status: 500 });
  }
}
