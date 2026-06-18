// packages/ai/router.ts — COMPLETE, copy as-is
import { GoogleGenerativeAI } from '@google/generative-ai'
import Anthropic              from '@anthropic-ai/sdk'
import OpenAI                 from 'openai'
import Redis                  from 'ioredis'
import { prisma }             from '@qubra/db'

const redis      = new Redis(process.env['REDIS_URL']!)
const gemini     = new GoogleGenerativeAI(process.env['GEMINI_API_KEY']!)
const anthropic  = new Anthropic({ apiKey: process.env['ANTHROPIC_API_KEY'] || 'dummy-key' })
const openrouter = new OpenAI({
  apiKey:  process.env['OPENROUTER_API_KEY'] || 'dummy-key',
  baseURL: 'https://openrouter.ai/api/v1'
})

const today = () => new Date().toISOString().slice(0, 10)

class AIRouter {
  // provider order = priority. Skips providers over their daily limit.
  private providers = [
    {
      name: 'GEMINI_FLASH', limit: 1400,
      call: async (p: string) => {
        const m = gemini.getGenerativeModel({ model: 'gemini-1.5-flash' })
        return (await m.generateContent(p)).response.text()
      }
    },
    {
      name: 'OPENROUTER', limit: 180,
      call: async (p: string) => {
        const r = await openrouter.chat.completions.create({
          model: 'meta-llama/llama-3.1-70b-instruct:free',
          messages: [{ role: 'user', content: p }]
        })
        return r.choices[0]?.message.content ?? ''
      }
    },
    {
      name: 'ANTHROPIC', limit: 9999,
      call: async (p: string) => {
        const m = await anthropic.messages.create({
          model: 'claude-3-5-haiku-20241022', max_tokens: 1024,
          messages: [{ role: 'user', content: p }]
        })
        return (m.content[0] as any).text
      }
    }
  ]

  async complete(prompt: string, purpose: string, userId?: string): Promise<string> {
    for (const provider of this.providers) {
      const key  = `ai:usage:${provider.name}:${today()}`
      const used = parseInt(await redis.get(key) ?? '0')
      if (used >= provider.limit) continue

      const start = Date.now()
      try {
        const result = await provider.call(prompt)
        await redis.incr(key)
        await redis.expire(key, 86400)
        await prisma.aIUsageLog.create({ data: {
          provider:     provider.name as any,
          model:        provider.name,
          purpose,
          ...(userId !== undefined ? { userId } : {}),
          inputTokens:  Math.ceil(prompt.length / 4),
          outputTokens: Math.ceil(result.length / 4),
          latencyMs:    Date.now() - start,
          success:      true
        }})
        return result
      } catch (e: any) {
        if (e.status === 429) { await redis.set(key, provider.limit); continue }
        throw e
      }
    }
    throw new Error('ALL_AI_PROVIDERS_EXHAUSTED')
  }

  // Gemini Pro only — use for heavy batch tasks at off-peak hours (2 AM cron jobs)
  async completeHeavy(prompt: string, purpose: string): Promise<string> {
    const key  = `ai:usage:GEMINI_PRO:${today()}`
    const used = parseInt(await redis.get(key) ?? '0')
    if (used >= 45) throw new Error('GEMINI_PRO_LIMIT_REACHED')
    const m = gemini.getGenerativeModel({ model: 'gemini-1.5-pro' })
    await redis.incr(key)
    await redis.expire(key, 86400)
    return (await m.generateContent(prompt)).response.text()
  }

  // 768-dimensional embedding for question deduplication
  async embed(text: string): Promise<number[]> {
    const m = gemini.getGenerativeModel({ model: 'text-embedding-004' })
    return (await m.embedContent(text)).embedding.values
  }
}

export const aiRouter = new AIRouter()
export * from './prompts'
