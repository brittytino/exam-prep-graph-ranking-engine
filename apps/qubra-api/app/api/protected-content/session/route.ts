import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { createProtectedSession } from "@/src/modules/protected-content/protectedContentService.server";
import { CreateViewerSessionDto } from "@/src/modules/protected-content/protectedContentSchema";
import {
  ContentAccessDeniedError,
  ConcurrentViewLimitError,
} from "@/src/modules/protected-content/protectedContentErrors";
import { handleError, ok, fail } from "@/src/common/http";

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);

    const body = await request.json();
    const dto = CreateViewerSessionDto.safeParse(body);
    if (!dto.success) {
      return fail("Invalid request body", 400);
    }

    // Extract IP address
    const forwarded = request.headers.get("x-forwarded-for");
    const ipAddress = forwarded?.split(",")[0]?.trim() ?? request.headers.get("x-real-ip") ?? "unknown";

    const result = await createProtectedSession(session.sub, dto.data, ipAddress);
    
    return ok(result);
  } catch (error) {
    if (error instanceof ContentAccessDeniedError) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.requiresSubscription ? "SUBSCRIPTION_REQUIRED" : error.appOnlyAccess ? "APP_ONLY" : "ACCESS_DENIED",
        },
        { status: 403 }
      );
    }
    if (error instanceof ConcurrentViewLimitError) {
      return NextResponse.json(
        {
          error: error.message,
          code: "CONCURRENT_LIMIT",
          currentCount: error.currentCount,
          maxAllowed: error.maxAllowed,
        },
        { status: 429 }
      );
    }
    return handleError(error, "Failed to create viewer session");
  }
}
