import { createWorker } from './index';

export const flashWorker = createWorker('flash', async (job: any) => {
  console.log('Processing flash challenge job:', job.id);
});
