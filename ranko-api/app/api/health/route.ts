import { NextRequest, NextResponse } from "next/server";
import { db } from "@/src/common/db";

export async function GET(request: NextRequest) {
  try {
    // Check DB
    await db`SELECT 1`;

    return NextResponse.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      services: {
        database: "up",
        redis: "unknown", // Check added in next phase
        rabbitmq: "unknown",
        elasticsearch: "unknown",
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        status: "unhealthy",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
