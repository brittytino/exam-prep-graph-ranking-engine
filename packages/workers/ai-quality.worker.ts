import { createWorker } from './index';\nexport const aiQualityWorker = createWorker('ai-quality', async (job: any) => {\n  console.log('Processing ai quality job:', job.id);\n});
