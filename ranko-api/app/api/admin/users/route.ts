import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { fail, handleError, ok } from "@/src/common/http";import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20")));
    const offset = (page - 1) * limit;

    interface TotalCountRow {
      total: string | number;
    }
    const [countRow] = await (db`SELECT COUNT(*) as total FROM users` as Promise<TotalCountRow[]>);
    const total = Number(countRow?.total ?? 0);

    const users = await db`
      SELECT id, email, full_name, role, locale, profile_picture_url, created_at
      FROM users
      ORDER BY created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    return ok({ users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    return handleError(error, "Unauthorized");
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
    return handleError(error, "Validation error");
  }
}
