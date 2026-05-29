import { getRedis } from './redis';
import { Effect } from 'effect';

export type EventTopic = 'analytics.test_submitted' | 'analytics.material_viewed' | 'notification.push';

export interface BaseEvent {
  topic: EventTopic;
  timestamp: string;
  payload: Record<string, any>;
}

/**
 * Emits an event to Redis Pub/Sub. 
 * This enables the CQRS pattern where the API simply writes transactional state and emits an event,
 * allowing background workers or separate microservices to consume the event and update analytics, 
 * leaderboards, and recommendation models without blocking the HTTP response.
 */
export const emitEvent = (topic: EventTopic, payload: Record<string, any>) =>
  Effect.tryPromise({
    try: async () => {
      const redis = await getRedis();
      const event: BaseEvent = {
        topic,
        timestamp: new Date().toISOString(),
        payload
      };
      
      // Use Redis PUBLISH. In a full production setup, this could be migrated to Kafka or RabbitMQ.
      await redis.publish(topic, JSON.stringify(event));
      return true;
    },
    catch: (error) => new Error(`Failed to emit event ${topic}: ${error}`)
  });
