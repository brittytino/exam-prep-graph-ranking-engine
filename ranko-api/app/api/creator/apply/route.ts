import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { applyAsCreator, getCreatorStatus } from "@/src/modules/creator-economy/service";
import { z } from "zod";

const schema = z.object({
  bio: z.string().min(20).max(1000),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    const { bio } = schema.parse(body);

    const creator = await applyAsCreator(session.sub, bio);

    return NextResponse.json({ success: true, creator });
  } catch (error: any) {
    console.error("Creator Application Error:", error);
    const status = error.message === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const creator = await getCreatorStatus(session.sub);
    return NextResponse.json({ success: true, creator });
  } catch (error: any) {
    const status = error.message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
