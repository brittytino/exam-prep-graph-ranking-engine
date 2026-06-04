import { ConsumeMessage } from "amqplib";
import { getQueueChannel } from "@/src/common/rabbitmq";

const QUEUE_NAME = "qubra.worker.default";

async function parsePayload(message: ConsumeMessage) {
  const raw = message.content.toString("utf8");
  return JSON.parse(raw) as Record<string, unknown>;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function handleEvent(routingKey: string, _payload: Record<string, unknown>) {
  switch (routingKey) {
    case "leaderboard.recalculate":
      // Placeholder for heavy aggregation writes in a dedicated worker.
      return;
    case "search.index.material":
    case "search.index.question":
      return;
    case "notifications.dispatch":
    case "notifications.daily-reminder":
    case "notifications.email":
      return;
    default:
      return;
  }
}

export async function ensureQueueBindings() {
  const channel = await getQueueChannel();
  await channel.assertQueue(QUEUE_NAME, { durable: true });
  await channel.bindQueue(QUEUE_NAME, "qubra.events", "#");
}

export async function consumeMessage() {
  const channel = await getQueueChannel();
  await channel.prefetch(20);

  await channel.consume(QUEUE_NAME, async (message) => {
    if (!message) {
      return;
    }

    try {
      const payload = await parsePayload(message);
      await handleEvent(message.fields.routingKey, payload);
      channel.ack(message);
    } catch (error) {
      console.error("Worker event failure", error);
      channel.nack(message, false, false);
    }
  });

  console.log("Qubra queue worker listening on", QUEUE_NAME);
}
