import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { handleError } from "@/src/common/http";
import { executePayoutEffect } from "@/src/modules/creator-economy/creatorService.server";
import { Effect } from "effect";
import { CreatorRuntime } from "@/src/modules/creator-economy/creatorController";

export async function POST(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);

    const body = await request.json();
    const { withdrawalId } = body;

    if (!withdrawalId) {
      return NextResponse.json({ success: false, message: "Missing withdrawalId" }, { status: 400 });
    }

    const program = executePayoutEffect(withdrawalId).pipe(
      Effect.map((result) => ({ success: true, result })),
      Effect.catchAll((e) => {
        const err = e as { _tag?: string; message?: string };
        return Effect.succeed({ success: false, message: err.message || "Payout execution failed", status: 400 });
      })
    );

    const result = await CreatorRuntime.runPromise(program);
    if (!result.success) {
      return NextResponse.json(result, { status: ('status' in result ? result.status : 200) });
    }

    return NextResponse.json(result);
  } catch (error) {
    return handleError(error, "Failed to execute creator payout");
  }
}
