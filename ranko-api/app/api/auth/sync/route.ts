import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { syncUser } from "@/src/modules/auth/service";
import { z } from "zod";

const schema = z.object({
  fullName: z.string().optional(),
  targetExamIds: z.array(z.string().uuid()).optional(),
  profilePictureUrl: z.string().url().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    const opts = schema.parse(body);

    const user = await syncUser(session.email, opts);

    return NextResponse.json({ success: true, user });
  } catch (error: any) {
    console.error("Error in auth sync:", error);
    const status = error.message === "Unauthorized" ? 401 : 400;
    return NextResponse.json(
      { success: false, error: error.message || "Failed to sync profile" },
      { status }
    );
  }
}
