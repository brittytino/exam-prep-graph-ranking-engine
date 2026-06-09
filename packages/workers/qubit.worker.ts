import { createWorker } from './index';

export const qubitWorker = createWorker('qubit', async (job: any) => {
  console.log('Processing qubit job:', job.id);
});
