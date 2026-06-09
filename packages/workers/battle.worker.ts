import { createWorker } from './index';\nexport const battleWorker = createWorker('battle', async (job: any) => {\n  console.log('Processing battle job:', job.id);\n});
