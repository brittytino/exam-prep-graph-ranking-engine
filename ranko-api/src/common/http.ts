import { NextResponse } from "next/server";
import { z } from "zod";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function fail(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    { ok: false, error: { message, details: details ?? null } },
    { status }
  );
}

export function handleError(error: unknown, fallbackMessage = "An unexpected error occurred") {
  if (error instanceof z.ZodError) {
    return fail("Validation failed", 400, error.errors);
  }

  const message = error instanceof Error ? error.message : String(error);
  
  if (message === "Unauthorized") return fail("Unauthorized", 401);
  if (message === "Forbidden") return fail("Forbidden", 403);
  if (message.includes("not found")) return fail(message, 404);
  if (message.includes("Payment required")) return fail(message, 402);

  console.error("API Error:", error);
  return fail(fallbackMessage, 500);
}
