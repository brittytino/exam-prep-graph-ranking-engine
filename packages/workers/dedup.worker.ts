import { createWorker } from './index';\nexport const dedupWorker = createWorker('dedup', async (job: any) => {\n  console.log('Processing dedup job:', job.id);\n});
