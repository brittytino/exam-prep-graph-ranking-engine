import { NextRequest } from "next/server";
import { searchContent, getAutocompleteSuggestions } from "@/src/modules/search/service";
import { ok, fail } from "@/src/common/http";
import { assertRateLimit, RATE_LIMITS } from "@/src/common/rate-limit";
import { getSessionFromRequest } from "@/src/common/auth";
import { prisma as db } from "@/src/common/prisma";

export async function GET(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    await assertRateLimit(`search:ip:${ip}`, RATE_LIMITS.SEARCH.limit, RATE_LIMITS.SEARCH.window);

    const { searchParams } = request.nextUrl;
    const query = searchParams.get("q") || "";
    const autocomplete = searchParams.get("autocomplete") === "true";

    if (autocomplete) {
      const examId = searchParams.get("examId") || undefined;
      const suggestions = await getAutocompleteSuggestions(query, examId);
      return ok({ suggestions, query });
    }

    const language = (searchParams.get("language") as "ta" | "en" | "bilingual") || "bilingual";
    const examId = searchParams.get("examId") || undefined;
    const scope = (searchParams.get("scope") as "materials" | "questions" | "all") || "materials";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));

    if (!query.trim()) {
      return ok({ items: [], pagination: { page, pageSize, total: 0, pages: 0 }, source: "postgresql" });
    }

    const result = await searchContent({ query, language, examId, scope, page, pageSize });

    if (!autocomplete) {
      const session = await getSessionFromRequest(request);
      if (session?.sub) {
        // Search history logging is disabled because searchHistory model was removed for production hardening
      }
    }

    return ok({
      items: result.items,
      pagination: {
        page: result.page,
        pageSize: result.pageSize,
        total: result.total,
        pages: Math.ceil(result.total / result.pageSize),
      },
      source: result.source,
    });
  } catch (error: any) {
    if (error.statusCode === 429) {
      return fail(error.message, 429);
    }
    console.error("Search Error:", error);
    return fail("Failed to search", 500);
  }
}
