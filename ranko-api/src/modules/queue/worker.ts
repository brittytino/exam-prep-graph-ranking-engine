import amqp from 'amqplib';
import { env } from '@/src/config/env';
import { db } from '@/src/common/db';
import { getRedis } from '@/src/common/redis';
import { indexMaterialDocument, indexQuestionDocument } from '@/src/modules/search/service';
import { sendOtpEmail } from '@/src/common/mailer';

async function processLeaderboardRecalculation(data: { examId: string; userId: string }) {
  try {
    const redis = getRedis();
    const leaderboardKey = `leaderboard:${data.examId}`;

    const scores = await db`
      SELECT u.id, u.full_name, u.profile_picture_url,
             AVG(ta.accuracy) as avg_accuracy,
             SUM(ta.correct_count) as total_correct,
             COUNT(ta.id) as tests_completed
      FROM test_attempts ta
      JOIN users u ON u.id = ta.user_id
      WHERE ta.exam_id = ${data.examId}
      GROUP BY u.id, u.full_name, u.profile_picture_url
      HAVING COUNT(ta.id) >= 1
      ORDER BY avg_accuracy DESC, total_correct DESC
      LIMIT 100
    `;

    await redis.del(leaderboardKey);
    await redis.set(leaderboardKey, JSON.stringify(scores), 'EX', 300);

    if (data.userId) {
      const rankResult = await redis.zrevrank(leaderboardKey, data.userId);
      if (rankResult !== null) {
        console.log(`User ${data.userId} rank updated for exam ${data.examId}: ${rankResult + 1}`);
      }
    }

    console.log(`Leaderboard recalculated for exam ${data.examId}`);
  } catch (error) {
    console.error('Failed to recalculate leaderboard:', error);
    throw error;
  }
}

async function processSearchIndexing(entityType: string, entityId: string) {
  try {
    if (entityType === 'material') {
      const [material] = await db`
        SELECT m.id as materialId, m.exam_id as examId, m.topic_id as topicId,
               m.title_ta as titleTa, m.title_en as titleEn,
               m.summary_ta as summaryTa, m.summary_en as summaryEn,
               m.language_mode as languageMode,
               s.id as subjectId
        FROM materials m
        LEFT JOIN topics t ON t.id = m.topic_id
        LEFT JOIN subjects s ON s.id = t.subject_id
        WHERE m.id = ${entityId}
      `;
      if (material) {
        await indexMaterialDocument(material);
        console.log(`Material ${entityId} indexed to Elasticsearch`);
      }
    } else if (entityType === 'question') {
      const [question] = await db`
        SELECT q.id as questionId, q.exam_id as examId, q.topic_id as topicId,
               q.question_ta as questionTa, q.question_en as questionEn,
               q.language_mode as languageMode, q.difficulty
        FROM questions q
        WHERE q.id = ${entityId}
      `;
      if (question) {
        await indexQuestionDocument(question);
        console.log(`Question ${entityId} indexed to Elasticsearch`);
      }
    }
  } catch (error) {
    console.error('Failed to index to Elasticsearch:', error);
    throw error;
  }
}

async function processNotification(data: { userId: string; kind: string; payload: Record<string, unknown> }) {
  try {
    const [user] = await db`SELECT email, full_name FROM users WHERE id = ${data.userId} LIMIT 1`;
    if (!user) return;

    switch (data.kind) {
      case 'daily-reminder':
        console.log(`Daily reminder for user ${data.userId}: Don't forget your daily study session!`);
        break;
      case 'payment-success':
        await sendOtpEmail(user.email, `Payment successful: ${JSON.stringify(data.payload)}`);
        break;
      case 'creator-status':
        await sendOtpEmail(user.email, `Creator status update: ${JSON.stringify(data.payload)}`);
        break;
      default:
        console.log(`Unknown notification kind: ${data.kind}`);
    }

    await db`
      INSERT INTO notification_logs (user_id, kind, payload_json, sent_at)
      VALUES (${data.userId}, ${data.kind}, ${JSON.stringify(data.payload)}, NOW())
    `;
  } catch (error) {
    console.error('Failed to process notification:', error);
    throw error;
  }
}

async function startWorker() {
  console.log('Worker starting...');

  try {
    const connection = await amqp.connect(env.RABBITMQ_URL);
    const channel = await connection.createChannel();
    const exchange = 'ranko.events';

    await channel.assertExchange(exchange, 'topic', { durable: true });

    const qLeaderboard = await channel.assertQueue('leaderboard_update', { durable: true });
    await channel.bindQueue(qLeaderboard.queue, exchange, 'leaderboard.#');

    channel.consume(qLeaderboard.queue, async (msg) => {
      if (!msg) return;
      try {
        const data = JSON.parse(msg.content.toString());
        await processLeaderboardRecalculation(data);
        channel.ack(msg);
      } catch (error) {
        console.error('Leaderboard processing failed:', error);
        channel.nack(msg, false, true);
      }
    });

    const qSearch = await channel.assertQueue('search_indexing', { durable: true });
    await channel.bindQueue(qSearch.queue, exchange, 'search.index.#');

    channel.consume(qSearch.queue, async (msg) => {
      if (!msg) return;
      try {
        const data = JSON.parse(msg.content.toString());
        await processSearchIndexing(data.entityType, data.entityId);
        channel.ack(msg);
      } catch (error) {
        console.error('Search indexing failed:', error);
        channel.nack(msg, false, true);
      }
    });

    const qNotify = await channel.assertQueue('notifications', { durable: true });
    await channel.bindQueue(qNotify.queue, exchange, 'notifications.#');

    channel.consume(qNotify.queue, async (msg) => {
      if (!msg) return;
      try {
        const data = JSON.parse(msg.content.toString());
        await processNotification(data);
        channel.ack(msg);
      } catch (error) {
        console.error('Notification processing failed:', error);
        channel.nack(msg, false, true);
      }
    });

    console.log('Worker listening for messages...');

    connection.on('close', () => {
      console.error('RabbitMQ connection closed, exiting...');
      process.exit(1);
    });
  } catch (error) {
    console.error('Worker failed to start:', error);
    process.exit(1);
  }
}

startWorker();
