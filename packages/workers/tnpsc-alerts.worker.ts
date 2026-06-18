// packages/workers/tnpsc-alerts.worker.ts
import { Worker } from 'bullmq'
import * as cheerio from 'cheerio'
import { prisma } from '@qubra/db'
import { aiRouter } from '@qubra/ai'
import { connection, queues } from './queues'

export const tnpscAlertsWorker = new Worker('qubra_tnpsc_alerts', async (job) => {
  const sources = [
    { url: 'https://www.tnpsc.gov.in/notifications.html', selector: 'table td a' },
  ]

  for (const source of sources) {
    try {
      const response = await fetch(source.url)
      const html = await response.text()
      const $ = cheerio.load(html)
      const links: { title: string; url: string }[] = []

      $(source.selector).each((_, el) => {
        const title = $(el).text().trim()
        const href = $(el).attr('href') ?? ''
        if (title && href) {
          links.push({
            title,
            url: href.startsWith('http') ? href : `https://www.tnpsc.gov.in/${href}`
          })
        }
      })

      for (const link of links.slice(0, 10)) {
        // Clean URL to make findFirst safe
        const cleanUrl = link.url.trim()
        const existing = await prisma.tNPSCAlert.findFirst({
          where: { sourceUrl: cleanUrl }
        })
        if (existing) continue // already processed

        let raw = ''
        let parsed = {
          title: link.title,
          titleTa: link.title,
          summary: link.title,
          summaryTa: link.title,
          alertType: 'GENERAL',
          examIds: [] as string[]
        }

        try {
          raw = await aiRouter.complete(`
            Classify this TNPSC notification and summarise in Tamil and English.
            Return JSON: {"title":"...", "titleTa":"...", "summary":"...", "summaryTa":"...",
                          "alertType":"EXAM_DATE|HALL_TICKET|RESULT|INTERVIEW|ANSWER_KEY|GENERAL",
                          "examIds":["group4","group2"]}
            TITLE: ${link.title}
          `, 'tnpsc_alert_classify')
          parsed = JSON.parse(raw.replace(/```json|```/g, '').trim())
        } catch (err) {
          console.warn('AI classification for TNPSC alert failed, using fallback properties:', err)
        }

        const alert = await prisma.tNPSCAlert.create({
          data: {
            sourceUrl: cleanUrl,
            title: parsed.title || link.title,
            titleTa: parsed.titleTa || link.title,
            summary: parsed.summary || link.title,
            summaryTa: parsed.summaryTa || link.title,
            alertType: (parsed.alertType || 'GENERAL') as any,
            examIds: parsed.examIds || [],
            publishedAt: new Date()
          }
        })

        // Push to notifications queue
        await queues.notifications.add('send_push', {
          examIds: parsed.examIds,
          alertId: alert.id,
          title: parsed.titleTa || parsed.title,
          body: parsed.summaryTa || parsed.summary,
          urgency: alert.alertType === 'HALL_TICKET' ? 'HIGH' : 'NORMAL'
        }).catch((err) => {
          console.warn('Failed to enqueue send_push notification for alert:', err)
        })
      }
    } catch (e) {
      console.error(`Alerts scrape failed for ${source.url}:`, e)
    }
  }
}, { connection: connection as any, concurrency: 1 })
