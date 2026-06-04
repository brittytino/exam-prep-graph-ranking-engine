import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { syncUserTx } from "@/src/modules/auth/authRepository.server";
import { AuthRuntime } from "@/src/modules/auth/authController";
import { SyncUserOpts } from "@/src/modules/auth/authTypes";
import { env } from "@/src/config/env";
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
    const parsed = schema.parse(body);

    const opts: SyncUserOpts = {};
    if (parsed.fullName !== undefined) opts.fullName = parsed.fullName;
    if (parsed.profilePictureUrl !== undefined) opts.profilePictureUrl = parsed.profilePictureUrl;
    if (parsed.targetExamIds !== undefined) opts.targetExamIds = parsed.targetExamIds;

    const program = syncUserTx(session.email, env.ADMIN_MAIL || "prod.qubra@gmail.com", opts);
    const user = await AuthRuntime.runPromise(program);

    return ok({ user });
  } catch (error) {
    return handleError(error, "Failed to sync user profile");
  }
}
