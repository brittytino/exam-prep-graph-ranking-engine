import { Worker } from 'bullmq';
import { Queue } from 'bullmq';

export const createWorker = (queueName: string, processor: any) => {
  return new Worker(queueName, processor, { connection: { host: 'localhost', port: 6379 } });
};

export const createQueue = (queueName: string) => {
  return new Queue(queueName, { connection: { host: 'localhost', port: 6379 } });
};
