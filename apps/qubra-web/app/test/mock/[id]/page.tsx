'use client'
import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { fetchApi } from '@/lib/api'

export default function MockTestPage() {
  const { id }    = useParams<{ id: string }>()
  const router    = useRouter()
  const [session, setSession]   = useState<any>(null)
  const [questions, setQs]      = useState<any[]>([])
  const [answers, setAnswers]   = useState<Record<string, string>>({})
  const [current, setCurrent]   = useState(0)
  const [marked, setMarked]     = useState<Set<string>>(new Set())
  const [timeLeft, setTimeLeft] = useState(0)
  const [submitting, setSub]    = useState(false)
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    fetchApi(`/api/tests/mock/start/${id}`, { method: 'POST' })
      .then((data: any) => {
        setSession(data.session)
        setQs(data.questions ?? [])
        setTimeLeft(data.durationSeconds ?? 10800)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  // Countdown timer
  useEffect(() => {
    if (!timeLeft) return
    const t = setInterval(() => setTimeLeft(s => {
      if (s <= 1) { clearInterval(t); handleSubmit(); return 0 }
      return s - 1
    }), 1000)
    return () => clearInterval(t)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft > 0])

  const handleSubmit = useCallback(async () => {
    if (submitting) return
    setSub(true)
    try {
      const res: any = await fetchApi(`/api/tests/${session?.id}/submit`, {
        method: 'POST',
        body:   JSON.stringify({ answers })
      })
      router.push(`/test/result/${res.attemptId ?? session?.id}`)
    } catch (e: any) {
      alert(e.message)
      setSub(false)
    }
  }, [session, answers, router, submitting])

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0f] text-white">
        <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const q        = questions[current]
  const mm       = Math.floor(timeLeft / 60)
  const ss       = timeLeft % 60
  const answered = Object.keys(answers).length

  if (!q) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0f] text-white">
        No questions loaded.
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-[#0a0a0f] text-white">
      {/* Question panel */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-gray-800">
          <span className="text-sm text-gray-400">Q {current + 1} / {questions.length}</span>
          <span className={`font-mono font-bold ${timeLeft < 300 ? 'text-red-400' : 'text-gray-300'}`}>
            {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
          </span>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-1.5 rounded-lg text-sm font-semibold disabled:opacity-50 transition-colors"
          >
            {submitting ? '⏳' : `Submit (${answered}/${questions.length})`}
          </button>
        </div>

        {/* Question */}
        <div className="flex-1 overflow-y-auto p-8">
          <p className="text-lg leading-relaxed mb-8">{q.questionEn ?? q.textEn}</p>
          {(q.questionTa ?? q.textTa) && (
            <p className="text-base text-gray-400 mb-8">{q.questionTa ?? q.textTa}</p>
          )}
          <div className="space-y-3 max-w-2xl">
            {(['A', 'B', 'C', 'D'] as const).map((opt, idx) => {
              const optText = q.optionsEn?.[idx] ?? q[`option${opt}En`] ?? q.optionsTa?.[idx] ?? ''
              return (
                <button
                  key={opt}
                  onClick={() => setAnswers(a => ({ ...a, [q.id]: opt }))}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    answers[q.id] === opt
                      ? 'border-orange-500 bg-orange-500/10'
                      : 'border-gray-700 hover:border-gray-500'
                  }`}
                >
                  <span className="font-bold text-gray-400 mr-3">{opt})</span>
                  {optText}
                </button>
              )
            })}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between px-8 py-4 border-t border-gray-800">
          <button
            onClick={() => setCurrent(c => Math.max(0, c - 1))}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
          >
            ← Prev
          </button>
          <button
            onClick={() => {
              const newSet = new Set(marked)
              newSet.has(q.id) ? newSet.delete(q.id) : newSet.add(q.id)
              setMarked(newSet)
            }}
            className={`px-4 py-2 rounded-lg transition-colors ${marked.has(q.id) ? 'bg-yellow-500/20 text-yellow-400' : 'bg-gray-800'}`}
          >
            {marked.has(q.id) ? '🔖 Marked' : 'Mark Review'}
          </button>
          <button
            onClick={() => setCurrent(c => Math.min(questions.length - 1, c + 1))}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Question palette */}
      <div className="w-64 border-l border-gray-800 p-4 overflow-y-auto">
        <div className="text-xs text-gray-500 mb-3 font-semibold uppercase tracking-wider">Question Palette</div>
        <div className="flex flex-wrap gap-2">
          {questions.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`w-9 h-9 rounded-lg text-xs font-semibold transition-all ${
                i === current        ? 'ring-2 ring-orange-500' : ''
              } ${
                marked.has(questions[i]?.id) ? 'bg-yellow-500/20 text-yellow-400' :
                answers[questions[i]?.id]     ? 'bg-green-500/20 text-green-400' :
                'bg-gray-800 text-gray-400'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
