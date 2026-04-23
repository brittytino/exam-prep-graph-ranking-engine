import { consumeMessage, ensureQueueBindings } from "@/src/modules/queue/workerRuntime";

async function bootstrap() {
  await ensureQueueBindings();
  await consumeMessage();
}

bootstrap().catch((error) => {
  console.error("Queue worker failed", error);
  process.exit(1);
});
