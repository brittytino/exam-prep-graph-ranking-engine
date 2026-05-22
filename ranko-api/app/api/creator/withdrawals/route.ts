import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { CreatorController } from "@/src/modules/creator-economy/creatorController";
import { handleError } from "@/src/common/http";

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    return await CreatorController.requestWithdrawal(request, session.sub);
  } catch (error) {
    return handleError(error, "Failed to request withdrawal");
  }
}
