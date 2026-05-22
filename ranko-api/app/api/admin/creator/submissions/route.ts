import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { fail, handleError, ok } from "@/src/common/http";
import { db } from "@/src/common/db";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const rows = await db`SELECT * FROM creator_submissions WHERE status = 'review' ORDER BY created_at DESC`;
    return ok(rows);
  } catch (error) {
    return handleError(error, "An unexpected error occurred");
  }
}