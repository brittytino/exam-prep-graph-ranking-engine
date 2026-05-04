import { NextRequest } from "next/server";
import { searchContent, getAutocompleteSuggestions } from "@/src/modules/search/service";
import { ok, fail } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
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
  } catch (error) {
    console.error("Search Error:", error);
    return fail("Failed to search", 500);
  }
}
