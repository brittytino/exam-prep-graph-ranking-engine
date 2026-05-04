import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { syncUser } from "@/src/modules/auth/service";
import { z } from "zod";
import { handleError, ok } from "@/src/common/http";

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

    return ok({ user });
  } catch (error) {
    return handleError(error, "Failed to sync user profile");
  }
}
