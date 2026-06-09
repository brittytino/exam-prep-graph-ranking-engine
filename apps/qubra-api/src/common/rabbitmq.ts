import amqp, { Channel, ChannelModel } from "amqplib";
import { env } from "@/src/config/env";
import { Redacted } from "effect";

let connection: ChannelModel | null = null;
let channel: Channel | null = null;
let reconnecting = false;

async function createConnection(): Promise<ChannelModel> {
  const conn = await amqp.connect(Redacted.value(env.RABBITMQ_URL));

  conn.on("error", (err) => {
    console.error("RabbitMQ connection error:", err.message);
    connection = null;
    channel = null;
    scheduleReconnect();
  });

  conn.on("close", () => {
    console.warn("RabbitMQ connection closed, attempting reconnect...");
    connection = null;
    channel = null;
    scheduleReconnect();
  });

  return conn;
}

function scheduleReconnect() {
  if (reconnecting) return;
  reconnecting = true;

  setTimeout(async () => {
    try {
      connection = await createConnection();
      channel = await connection.createChannel();
      await channel.assertExchange("qubra.events", "topic", { durable: true });
      console.log("RabbitMQ reconnected successfully");
    } catch {
      reconnecting = false;
      scheduleReconnect();
    }
  }, 5000);
}

export async function getQueueChannel() {
  if (channel) return channel;

  connection = await createConnection();
  channel = await connection.createChannel();
  await channel.assertExchange("qubra.events", "topic", { durable: true });
  reconnecting = false;
  return channel;
}

export async function publishQueueEvent(routingKey: string, payload: unknown) {
  try {
    const ch = await getQueueChannel();
    ch.publish("qubra.events", routingKey, Buffer.from(JSON.stringify(payload)), {
      persistent: true,
      contentType: "application/json",
    });
    return true;
  } catch (error) {
    console.error("Queue publish failed:", error instanceof Error ? error.message : "unknown");
    return false;
  }
}

export async function closeQueueConnection() {
  if (channel) {
    await channel.close().catch(() => {});
    channel = null;
  }
  if (connection) {
    await connection.close().catch(() => {});
    connection = null;
  }
}
