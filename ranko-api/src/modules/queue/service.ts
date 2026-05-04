import { publishQueueEvent } from "@/src/common/rabbitmq";

export async function queueLeaderboardRecalculation(examId: string, userId?: string) {
  await publishQueueEvent("leaderboard.recalculate", { examId, userId });
}

export async function queueSearchReindex(entityType: "material" | "question", entityId: string) {
  await publishQueueEvent(`search.index.${entityType}`, { entityType, entityId });
}

export async function queueNotification(input: {
  userId: string;
  kind: "daily-reminder" | "payment-success" | "creator-status";
  payload: Record<string, unknown>;
}) {
  await publishQueueEvent("notifications.dispatch", input);
}
