import amqp, { Channel, ChannelModel } from "amqplib";
import { env } from "@/src/config/env";

let connection: ChannelModel | null = null;
let channel: Channel | null = null;

export async function getQueueChannel() {
  if (channel) {
    return channel;
  }
  connection = await amqp.connect(env.RABBITMQ_URL);
  channel = await connection.createChannel();
  await channel.assertExchange("ranko.events", "topic", { durable: true });
  return channel;
}

export async function publishQueueEvent(routingKey: string, payload: unknown) {
  try {
    const ch = await getQueueChannel();
    ch.publish("ranko.events", routingKey, Buffer.from(JSON.stringify(payload)), {
      persistent: true,
      contentType: "application/json"
    });
    return true;
  } catch (error) {
    console.error("Queue publish skipped", {
      routingKey,
      error: error instanceof Error ? error.message : "unknown"
    });
    return false;
  }
}
