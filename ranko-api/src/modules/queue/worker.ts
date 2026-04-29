import amqp from 'amqplib';
import { env } from '@/src/config/env';
import { db } from '@/src/common/db';

async function startWorker() {
  console.log('👷 Worker starting...');

  try {
    const connection = await amqp.connect(env.RABBITMQ_URL);
    const channel = await connection.createChannel();
    const exchange = 'ranko.events';

    await channel.assertExchange(exchange, 'topic', { durable: true });

    // 1. Leaderboard Update Queue
    const qLeaderboard = await channel.assertQueue('leaderboard_update', { durable: true });
    await channel.bindQueue(qLeaderboard.queue, exchange, 'leaderboard.update');
    
    channel.consume(qLeaderboard.queue, async (msg) => {
      if (!msg) return;
      const data = JSON.parse(msg.content.toString());
      console.log('📊 Processing leaderboard update:', data);
      
      // Real-world: compute rankings in Redis here
      
      channel.ack(msg);
    });

    // 2. Search Indexing Queue
    const qSearch = await channel.assertQueue('search_indexing', { durable: true });
    await channel.bindQueue(qSearch.queue, exchange, 'search.index');

    channel.consume(qSearch.queue, async (msg) => {
      if (!msg) return;
      const data = JSON.parse(msg.content.toString());
      console.log('🔍 Processing search indexing:', data);
      
      // Real-world: sync to Elasticsearch here
      
      channel.ack(msg);
    });

    // 3. Notifications Queue
    const qNotify = await channel.assertQueue('notifications', { durable: true });
    await channel.bindQueue(qNotify.queue, exchange, 'notification.*');

    channel.consume(qNotify.queue, async (msg) => {
      if (!msg) return;
      const data = JSON.parse(msg.content.toString());
      console.log('🔔 Processing notification:', data);
      
      // Real-world: send push/email here
      
      channel.ack(msg);
    });

    console.log('🚀 Worker listening for messages...');
  } catch (error) {
    console.error('💥 Worker failed to start:', error);
    process.exit(1);
  }
}

startWorker();
