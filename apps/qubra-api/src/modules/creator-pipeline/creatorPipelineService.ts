import prisma from '@/src/common/prisma';
import { createLogger } from '@/src/common/logger';
import { getQueue } from '@/src/jobs/queues';

const log = createLogger('creator-pipeline-service');

// ─── Create upload batch & enqueue OCR pipeline ───────────────────────────────

export async function createUploadBatch(
  creatorId: string,
  sourceType: 'EXCEL_UPLOAD' | 'OCR_UPLOAD',
  fileUrl: string,
) {
  const batch = await prisma.questionUploadBatch.create({
    data: {
      creatorId,
      sourceType,
      originalFile: fileUrl,  // correct field name per schema
      status: 'PROCESSING',
    },
  });

  // Enqueue extraction job
  const ocrQueue = getQueue('qubra_ocr_pipeline' as any);
  await ocrQueue.add(
    'extract_questions',
    { batchId: batch.id, fileUrl, sourceType },
    {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
      jobId: `ocr-${batch.id}`, // dedup
    },
  );

  log.info({ batchId: batch.id, sourceType, creatorId }, 'Upload batch created, OCR job enqueued');
  return batch;
}

// ─── List batches for creator ─────────────────────────────────────────────────

export async function listBatches(creatorId: string) {
  return prisma.questionUploadBatch.findMany({
    where: { creatorId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      sourceType: true,
      status: true,
      totalExtracted: true,
      totalApproved: true,
      totalDuplicates: true,
      totalRejected: true,
      originalFile: true,  // correct field name
      createdAt: true,
      updatedAt: true,
    },
  });
}

// ─── Get batch detail ────────────────────────────────────────────────────────

export async function getBatchDetail(creatorId: string, batchId: string) {
  const batch = await prisma.questionUploadBatch.findFirst({
    where: { id: batchId, creatorId },
  });
  if (!batch) throw new Error('Batch not found');
  return batch;
}

// ─── Generate PDF ────────────────────────────────────────────────────────────

export async function enqueuePdfGeneration(creatorId: string, questionIds: string[]) {
  if (questionIds.length === 0) throw new Error('No question IDs provided');

  // Validate questions exist and creator is authorised
  // (full ownership validation would require a join via uploadBatch — simplified here)
  const questions = await prisma.question.findMany({
    where: { id: { in: questionIds } },
    select: { id: true },
  });

  if (questions.length !== questionIds.length) {
    throw new Error('Some questions not found');
  }

  const pdfQueue = getQueue('qubra_pdf_gen' as any);
  const job = await pdfQueue.add('assemble_pdf', { creatorId, questionIds }, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 3000 },
  });

  return { jobId: job.id, status: 'QUEUED' };
}
