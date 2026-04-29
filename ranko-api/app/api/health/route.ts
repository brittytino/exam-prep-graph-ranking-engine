import { NextRequest, NextResponse } from "next/server";
import { db } from "@/src/common/db";
import { getRedis } from "@/src/common/redis";
import { getSearchClient } from "@/src/common/elasticsearch";
import { getQueueChannel } from "@/src/common/rabbitmq";

export async function GET(request: NextRequest) {
  const services: Record<string, string> = {};

  try {
    await db`SELECT 1`;
    services.database = "up";
  } catch {
    services.database = "down";
  }

  try {
    const redis = getRedis();
    await redis.ping();
    services.redis = "up";
  } catch {
    services.redis = "down";
  }

  try {
    const client = getSearchClient();
    await client.cluster.health();
    services.elasticsearch = "up";
  } catch {
    services.elasticsearch = "down";
  }

  try {
    await getQueueChannel();
    services.rabbitmq = "up";
  } catch {
    services.rabbitmq = "down";
  }

  const isHealthy = Object.values(services).every(s => s === "up");

  return NextResponse.json(
    {
      status: isHealthy ? "healthy" : "degraded",
      timestamp: new Date().toISOString(),
      services,
    },
    { status: isHealthy ? 200 : 503 }
  );
}
