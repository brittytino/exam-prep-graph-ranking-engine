import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { CreatorController } from "@/src/modules/creator-economy/creatorController";
import { handleError } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request, ["creator", "admin"]);
    return await CreatorController.getSubmissions(session.sub);
  } catch (error) {
    return handleError(error, "Failed to list submissions");
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request, ["creator", "admin"]);
    return await CreatorController.submitMaterial(request, session.sub);
  } catch (error) {
    return handleError(error, "Failed to submit material");
  }
}