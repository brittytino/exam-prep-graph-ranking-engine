import { publishQueueEvent } from "@/src/common/rabbitmq";

export async function queueDailyReminder(userId: string, examId: string) {
  await publishQueueEvent("notifications.daily-reminder", {
    userId,
    examId,
    scheduledAt: new Date().toISOString()
  });
}

export async function queueTransactionalEmail(input: {
  userId: string;
  template: "payment_success" | "submission_approved" | "withdrawal_processed";
  variables: Record<string, string>;
}) {
  await publishQueueEvent("notifications.email", input);
}
