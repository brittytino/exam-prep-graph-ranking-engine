import { NextRequest } from "next/server";
import { z } from "zod";
import { fail, ok } from "@/src/common/http";
import { searchContent } from "@/src/modules/search/service";

const querySchema = z.object({
  q: z.string().min(1),
  language: z.enum(["ta", "en", "bilingual"]).default("bilingual"),
  examId: z.string().uuid().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20)
});

export async function GET(request: NextRequest) {
  try {
    const params = querySchema.parse({
      q: request.nextUrl.searchParams.get("q") ?? "",
      language: request.nextUrl.searchParams.get("language") ?? "bilingual",
      examId: request.nextUrl.searchParams.get("examId") ?? undefined,
      page: request.nextUrl.searchParams.get("page") ?? "1",
      pageSize: request.nextUrl.searchParams.get("pageSize") ?? "20"
    });

    const result = await searchContent({
      query: params.q,
      language: params.language,
      examId: params.examId,
      page: params.page,
      pageSize: params.pageSize
    });

    return ok(result);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to search", 400);
  }
}
