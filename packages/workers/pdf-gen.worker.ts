import { createWorker } from './index';\nexport const pdfGenWorker = createWorker('pdf-gen', async (job: any) => {\n  console.log('Processing pdf gen job:', job.id);\n});
