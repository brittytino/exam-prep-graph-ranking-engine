import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { ok, fail } from "@/src/common/http";
import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20")));
    const offset = (page - 1) * limit;

    const [countRow] = await db`SELECT COUNT(*) as total FROM users`;
    const total = Number(countRow.total);

    const users = await db`
      SELECT id, email, full_name, role, locale, profile_picture_url, created_at
      FROM users
      ORDER BY created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    return ok({ users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    if (error.message === "Forbidden") return fail("Forbidden", 403);
    console.error("List Users Error:", error);
    return fail("Failed to fetch users", 500);
  }
}

const updateRoleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(["student", "creator", "admin"]),
});

export async function PATCH(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const body = await request.json();
    const { userId, role } = updateRoleSchema.parse(body);

    const [user] = await db`
      UPDATE users SET role = ${role}, updated_at = NOW()
      WHERE id = ${userId}
      RETURNING id, email, full_name, role
    `;

    if (!user) return fail("User not found", 404);
    return ok(user);
  } catch (error) {
    if (error instanceof z.ZodError) return fail("Validation error", 400, error.errors);
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    if (error.message === "Forbidden") return fail("Forbidden", 403);
    console.error("Update User Error:", error);
    return fail("Failed to update user", 500);
  }
}
