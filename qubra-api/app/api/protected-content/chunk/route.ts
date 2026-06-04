import { NextRequest, NextResponse } from "next/server";
import { streamProtectedChunk } from "@/src/modules/protected-content/streamingService.server";
import { checkPageRateLimit } from "@/src/modules/protected-content/antiPiracyService.server";
import { ContentChunkRequestDto } from "@/src/modules/protected-content/protectedContentSchema";
import { ViewerSessionExpiredError, ContentChunkError } from "@/src/modules/protected-content/protectedContentErrors";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const dto = ContentChunkRequestDto.safeParse({
      token: searchParams.get("token"),
      page: searchParams.get("page") ?? "1",
    });

    if (!dto.success) {
      return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
    }

    // Rate limit check — max 200 page requests per session per 10 minutes
    const rateCheck = await checkPageRateLimit(dto.data.token);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: "Too many page requests. Slow down.", code: "RATE_LIMITED" },
        {
          status: 429,
          headers: { "Retry-After": "60" },
        }
      );
    }

    // Stream the chunk (raw bytes — no URL exposure)
    const chunk = await streamProtectedChunk({
      sessionToken: dto.data.token,
      page: dto.data.page,
    });

    // Return raw bytes with protective headers — NEVER include source URL
    const headers = new Headers({
      "Content-Type": chunk.contentType,
      "Cache-Control": "no-store, no-cache, must-revalidate, private",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Content-Security-Policy": "default-src 'none'",
      "X-Qubra-Protected": "1",
      // Remaining rate limit for client info
      "X-RateLimit-Remaining": rateCheck.remaining.toString(),
    });

    if (chunk.contentLength) {
      headers.set("Content-Length", chunk.contentLength.toString());
    }

    return new NextResponse(chunk.body, { status: 200, headers });
  } catch (error) {
    if (error instanceof ViewerSessionExpiredError) {
      return NextResponse.json({ error: error.message, code: "SESSION_EXPIRED" }, { status: 401 });
    }
    if (error instanceof ContentChunkError) {
      return NextResponse.json({ error: error.message, code: "CHUNK_ERROR" }, { status: 502 });
    }
    console.error("[protected-content/chunk]", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
