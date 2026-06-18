// packages/workers/ocr-pipeline.worker.ts
import { Worker }          from 'bullmq'
import * as XLSX           from 'xlsx'
import { ImageAnnotatorClient } from '@google-cloud/vision'
import { prisma }          from '@qubra/db'
import { aiRouter, prompts } from '@qubra/ai'
import { connection, queues }  from './queues'

function mapExcelRowToQuestion(row: any): any {
  return {
    textEn:        String(row.textEn || row.question_en || row.QuestionEn || row.Question || ''),
    textTa:        String(row.textTa || row.question_ta || row.QuestionTa || ''),
    optionA_en:    String(row.optionA_en || row.optionAEn || row.OptionA || ''),
    optionA_ta:    String(row.optionA_ta || row.optionATa || ''),
    optionB_en:    String(row.optionB_en || row.optionBEn || row.OptionB || ''),
    optionB_ta:    String(row.optionB_ta || row.optionBTa || ''),
    optionC_en:    String(row.optionC_en || row.optionCEn || row.OptionC || ''),
    optionC_ta:    String(row.optionC_ta || row.optionCTa || ''),
    optionD_en:    String(row.optionD_en || row.optionDEn || row.OptionD || ''),
    optionD_ta:    String(row.optionD_ta || row.optionDTa || ''),
    correctAnswer: String(row.correctAnswer || row.answer || row.Answer || 'A').trim().toUpperCase(),
    explanationEn: String(row.explanationEn || row.explanation || row.Explanation || ''),
    explanationTa: String(row.explanationTa || row.explanationTa || ''),
    subject:       String(row.subject || row.Subject || 'General Studies'),
    topic:         String(row.topic || row.Topic || ''),
    difficulty:    String(row.difficulty || row.Difficulty || 'Medium'),
    sourceYear:    row.sourceYear ? Number(row.sourceYear) : undefined
  }
}

export const ocrPipelineWorker = new Worker('qubra_ocr_pipeline', async (job) => {
  const { batchId, fileUrl, sourceType } = job.data
  let rawQuestions: any[]

  if (sourceType === 'EXCEL_UPLOAD') {
    const buf  = await fetch(fileUrl).then(r => r.arrayBuffer())
    const wb   = XLSX.read(buf, { type: 'buffer' })
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]])
    rawQuestions = rows.map(mapExcelRowToQuestion)  // map column names to RawQuestion shape
  } else {
    // OCR path
    const visionClient = new ImageAnnotatorClient({
      credentials: JSON.parse(process.env.GOOGLE_CLOUD_VISION_KEY || '{}')
    })
    const [result] = await visionClient.textDetection(fileUrl)
    const ocrText  = result.textAnnotations?.[0]?.description ?? ''
    const jsonStr  = await aiRouter.complete(prompts.extractQuestions(ocrText), 'question_extraction')
    rawQuestions   = JSON.parse(jsonStr.replace(/```json|```/g, '').trim())
  }

  await prisma.questionUploadBatch.update({
    where: { id: batchId },
    data:  { totalExtracted: rawQuestions.length, status: 'REVIEW' }
  })

  // Enqueue one dedup job per extracted question
  for (const q of rawQuestions) {
    await queues.dedup.add('hash_check', { question: q, batchId }, {
      attempts: 3,
      backoff:  { type: 'exponential', delay: 2000 }
    })
  }
}, { connection: connection as any, concurrency: 3 })
