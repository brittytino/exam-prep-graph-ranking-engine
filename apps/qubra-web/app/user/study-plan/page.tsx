'use client'
import { useEffect, useState } from 'react'
import { fetchApi } from '@/lib/api'

const TASK_COLORS: Record<string, string> = {
  STUDY:           'bg-blue-500/20 border-blue-500/40 text-blue-300',
  REVISE:          'bg-purple-500/20 border-purple-500/40 text-purple-300',
  TEST:            'bg-orange-500/20 border-orange-500/40 text-orange-300',
  REST:            'bg-gray-500/20 border-gray-500/40 text-gray-400',
  CURRENT_AFFAIRS: 'bg-teal-500/20 border-teal-500/40 text-teal-300',
  FLASH_CHALLENGE: 'bg-yellow-500/20 border-yellow-500/40 text-yellow-300',
}

export default function StudyPlanPage() {
  const [plan, setPlan]       = useState<any>(null)
  const [generating, setGen] = useState(false)
  const [weekOffset, setWeek] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchApi('/api/ai/study-plan')
      .then((d: any) => setPlan(d))
      .catch(() => setPlan(null))
      .finally(() => setLoading(false))
  }, [])

  const generate = async () => {
    setGen(true)
    try {
      await fetchApi('/api/ai/study-plan/generate', { method: 'POST' })
      // Poll until plan is ready
      const poll = setInterval(async () => {
        const d: any = await fetchApi('/api/ai/study-plan')
        if (d?.entries?.length) {
          setPlan(d)
          setGen(false)
          clearInterval(poll)
        }
      }, 3000)
    } catch (e: any) {
      alert(e.message)
      setGen(false)
    }
  }

  const complete = async (entryId: string) => {
    try {
      await fetchApi('/api/ai/study-plan/complete', {
        method: 'POST',
        body: JSON.stringify({ entryId })
      })
      setPlan((p: any) => ({
        ...p,
        entries: p.entries.map((e: any) => e.id === entryId ? { ...e, isCompleted: true } : e)
      }))
    } catch (e: any) {
      alert(e.message)
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0f]">
        <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!plan) {
    return (
      <div className="max-w-2xl mx-auto mt-20 text-center p-8 text-white">
        <h1 className="text-2xl font-bold mb-4">Your AI Study Plan 📅</h1>
        <p className="text-gray-400 mb-8">
          Get a personalised day-by-day study schedule tailored to your exam, weak topics, and available time.
        </p>
        <button
          onClick={generate}
          disabled={generating}
          className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-2xl font-bold disabled:opacity-50 transition-colors"
        >
          {generating ? '⏳ Generating your plan...' : 'Generate My Plan'}
        </button>
      </div>
    )
  }

  // Weekly calendar view
  const now       = new Date()
  const weekStart = new Date(now)
  weekStart.setDate(now.getDate() - now.getDay() + weekOffset * 7)
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart)
    d.setDate(weekStart.getDate() + i)
    return d
  })

  return (
    <div className="max-w-5xl mx-auto p-6 text-white">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Study Plan 📅</h1>
        <div className="flex gap-2">
          <button onClick={() => setWeek(w => w - 1)} className="px-3 py-1 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm transition-colors">←</button>
          <button onClick={() => setWeek(0)} className="px-3 py-1 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm transition-colors">Today</button>
          <button onClick={() => setWeek(w => w + 1)} className="px-3 py-1 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm transition-colors">→</button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map(day => {
          const dayStr  = day.toISOString().slice(0, 10)
          const isToday = day.toDateString() === now.toDateString()
          const entries = (plan.entries ?? []).filter((e: any) => e.date?.slice(0, 10) === dayStr)

          return (
            <div key={dayStr} className={`rounded-xl p-2 min-h-[8rem] ${isToday ? 'bg-orange-500/10 ring-1 ring-orange-500' : 'bg-gray-900'}`}>
              <div className={`text-xs font-semibold mb-2 text-center ${isToday ? 'text-orange-400' : 'text-gray-500'}`}>
                {day.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' })}
              </div>
              {entries.map((e: any) => (
                <div
                  key={e.id}
                  onClick={() => !e.isCompleted && complete(e.id)}
                  className={`text-xs p-1.5 mb-1 rounded-lg border cursor-pointer transition-all
                    ${e.isCompleted ? 'opacity-40 line-through' : 'hover:opacity-80'}
                    ${TASK_COLORS[e.taskType] ?? 'bg-gray-700 text-gray-300'}`}
                >
                  {e.taskTitle?.slice(0, 30)}
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
