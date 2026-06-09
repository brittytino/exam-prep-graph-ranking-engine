import { createWorker } from './index';\nexport const ocrPipelineWorker = createWorker('ocr-pipeline', async (job: any) => {\n  console.log('Processing ocr pipeline job:', job.id);\n});
