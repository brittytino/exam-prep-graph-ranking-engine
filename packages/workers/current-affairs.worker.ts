// packages/workers/current-affairs.worker.ts
import { Worker } from 'bullmq'
import * as cheerio from 'cheerio'
import { prisma } from '@qubra/db'
import { aiRouter, prompts } from '@qubra/ai'
import { connection } from './queues'

const NEWS_SOURCES = [
  'https://feeds.feedburner.com/dinamalar',   // RSS feed
  'https://www.thenewsminute.com/tamil-nadu', // scrape
]

async function resolveTopicAndExam(subjectName: string, topicName: string) {
  let exam = await prisma.exam.findFirst({
    where: { code: 'TNPSC-G4' }
  });
  if (!exam) {
    exam = await prisma.exam.create({
      data: {
        code: 'TNPSC-G4',
        nameEn: 'TNPSC Group 4',
        nameTa: 'TNPSC குரூப் 4',
        isActive: true
      }
    });
  }

  let subject = await prisma.subject.findFirst({
    where: { examId: exam.id, code: 'CURRENT_AFFAIRS' }
  });
  if (!subject) {
    subject = await prisma.subject.create({
      data: {
        examId: exam.id,
        code: 'CURRENT_AFFAIRS',
        nameEn: 'Current Affairs',
        nameTa: 'நடப்பு நிகழ்வுகள்',
        isActive: true
      }
    });
  }

  const topicCode = (topicName || 'GENERAL').toUpperCase().replace(/[^A-Z0-9]/g, '_').slice(0, 10);
  let topic = await prisma.topic.findFirst({
    where: { subjectId: subject.id, code: topicCode }
  });
  if (!topic) {
    topic = await prisma.topic.create({
      data: {
        subjectId: subject.id,
        code: topicCode,
        nameEn: topicName || 'General Current Affairs',
        nameTa: topicName || 'பொது நடப்பு நிகழ்வுகள்',
        isActive: true
      }
    });
  }

  return { examId: exam.id, topicId: topic.id };
}

export const currentAffairsWorker = new Worker('qubra_current_affairs', async (job) => {
  if (job.name !== 'scrape_news') return

  for (const url of NEWS_SOURCES) {
    try {
      const response = await fetch(url)
      const html = await response.text()
      const $ = cheerio.load(html)
      const items: string[] = []

      // Extract headlines — adjust selectors per source
      $('item description, article p').each((_, el) => {
        const text = $(el).text().trim()
        if (text.length > 100) items.push(text.slice(0, 500))
      })

      // Take a few items to avoid overloading
      for (const newsText of items.slice(0, 5)) {
        let jsonStr = ''
        try {
          jsonStr = await aiRouter.complete(
            prompts.currentAffairsMCQ(newsText),
            'current_affairs_generation'
          )
        } catch (err) {
          console.warn('AI current affairs question generation failed:', err)
          continue
        }

        let questions: any[] = []
        try {
          questions = JSON.parse(jsonStr.replace(/```json|```/g, '').trim())
        } catch (err) {
          console.warn('Failed to parse current affairs questions JSON:', err)
          continue
        }

        for (const q of questions) {
          const optionsEn = [
            q.optionA_en || q.optionAEn || q.optionA || '',
            q.optionB_en || q.optionBEn || q.optionB || '',
            q.optionC_en || q.optionCEn || q.optionC || '',
            q.optionD_en || q.optionDEn || q.optionD || ''
          ];
          const optionsTa = [
            q.optionA_ta || q.optionATa || '',
            q.optionB_ta || q.optionBTa || '',
            q.optionC_ta || q.optionCTa || '',
            q.optionD_ta || q.optionDTa || ''
          ];
          const answerIndex = 
            q.correctAnswer === 'B' ? 1 :
            q.correctAnswer === 'C' ? 2 :
            q.correctAnswer === 'D' ? 3 : 0;

          const { examId, topicId } = await resolveTopicAndExam(q.subject || 'Current Affairs', q.topic || 'General');

          await prisma.question.create({
            data: {
              examId,
              topicId,
              difficulty: (q.difficulty || 'medium').toLowerCase() as any,
              languageMode: (q.textEn && q.textTa ? 'bilingual' : q.textEn ? 'en' : 'ta') as any,
              questionEn: q.textEn || q.questionEn || '',
              questionTa: q.textTa || q.questionTa || '',
              optionsEn,
              optionsTa,
              answerIndex,
              explanationEn: q.explanationEn || '',
              explanationTa: q.explanationTa || '',
              metadataJson: {
                sourceType: 'AI_GENERATED'
              } as any,
              isActive: true
            }
          })
        }
      }
    } catch (e) {
      console.error(`News scrape failed for ${url}:`, e)
      // Continue with next source, don't throw
    }
  }
}, { connection: connection as any, concurrency: 2 })
