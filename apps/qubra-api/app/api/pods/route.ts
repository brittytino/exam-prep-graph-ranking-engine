import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { createPod, getPodsForUser } from "@/src/modules/pods/service";
import { fail, handleError, ok } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const pods = await getPodsForUser(session.sub);
    return ok({ pods });
  } catch (error) {
    return handleError(error, "Failed to fetch study pods");
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    
    if (!body.name) {
      return fail("Pod name is required", 400);
    }
    
    const pod = await createPod(session.sub, body.name, body.examId);
    return ok({ pod });
  } catch (error) {
    return handleError(error, "Failed to create study pod");
  }
}
