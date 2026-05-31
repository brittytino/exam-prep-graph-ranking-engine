import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { CreatorController } from "@/src/modules/creator-economy/creatorController";
import { handleError } from "@/src/common/http";
import { assertRateLimit, RATE_LIMITS } from "@/src/common/rate-limit";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request, ["creator", "admin"]);
    await assertRateLimit(`creator:submissions:get:${session.sub}`, RATE_LIMITS.API_AUTHED.limit, RATE_LIMITS.API_AUTHED.window);
    return await CreatorController.getSubmissions(session.sub);
  } catch (error) {
    return handleError(error, "Failed to list submissions");
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request, ["creator", "admin"]);
    await assertRateLimit(`creator:submissions:post:${session.sub}`, RATE_LIMITS.API_AUTHED.limit, RATE_LIMITS.API_AUTHED.window);
    return await CreatorController.submitMaterial(request, session.sub);
  } catch (error) {
    return handleError(error, "Failed to submit material");
  }
}