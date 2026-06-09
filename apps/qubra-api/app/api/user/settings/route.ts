import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { handleError, ok } from "@/src/common/http";
import { z } from "zod";

const settingsSchema = z.object({
  dailyGoalMinutes: z.number().min(5).max(1440).optional(),
  locale: z.string().optional(),
  whatsappOptIn: z.boolean().optional(),
  marketingEmails: z.boolean().optional(),
});

export async function PUT(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    const data = settingsSchema.parse(body);

    if (Object.keys(data).length === 0) {
      return ok({ message: "No settings provided" });
    }

    // Update user base table for directly available fields
    if (data.dailyGoalMinutes !== undefined || data.locale !== undefined || data.whatsappOptIn !== undefined) {
      await db`
        UPDATE users SET
          daily_goal_minutes = COALESCE(${data.dailyGoalMinutes ?? null}, daily_goal_minutes),
          locale = COALESCE(${data.locale ?? null}, locale),
          whatsapp_opt_in = COALESCE(${data.whatsappOptIn ?? null}, whatsapp_opt_in)
        WHERE id = ${session.sub}
      `;
    }

    // Update notification preferences
    if (data.marketingEmails !== undefined) {
      await db`
        INSERT INTO notification_preferences (id, user_id, marketing_emails, updated_at)
        VALUES (gen_random_uuid(), ${session.sub}, ${data.marketingEmails}, NOW())
        ON CONFLICT (user_id) DO UPDATE SET 
          marketing_emails = EXCLUDED.marketing_emails,
          updated_at = NOW()
      `;
    }

    return ok({ success: true, message: "Settings updated successfully" });
  } catch (error) {
    return handleError(error, "Failed to update settings");
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    
    const users = await db`
      SELECT u.daily_goal_minutes, u.locale, u.whatsapp_opt_in, np.marketing_emails
      FROM users u
      LEFT JOIN notification_preferences np ON np.user_id = u.id
      WHERE u.id = ${session.sub}
    ` as any[];
    
    if (users.length === 0) return NextResponse.json({ error: "User not found" }, { status: 404 });
    
    return ok({
      settings: {
        dailyGoalMinutes: users[0].daily_goal_minutes,
        locale: users[0].locale,
        whatsappOptIn: users[0].whatsapp_opt_in,
        marketingEmails: users[0].marketing_emails ?? false,
      }
    });
  } catch (error) {
    return handleError(error, "Failed to fetch settings");
  }
}
