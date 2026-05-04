import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { applyAsCreator, getCreatorStatus } from "@/src/modules/creator-economy/service";
import { z } from "zod";
import { handleError, ok } from "@/src/common/http";

const schema = z.object({
  bio: z.string().min(20).max(1000),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    const { bio } = schema.parse(body);

    const creator = await applyAsCreator(session.sub, bio);

    return ok({ creator }, 201);
  } catch (error) {
    return handleError(error, "Failed to apply as creator");
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const creator = await getCreatorStatus(session.sub);
    return ok({ creator });
  } catch (error) {
    return handleError(error, "Failed to fetch creator status");
  }
}
