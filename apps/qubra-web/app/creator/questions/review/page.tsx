'use client'
import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { fetchApi } from '@/lib/api'

function ReviewContent() {
  const params  = useSearchParams()
  const router  = useRouter()
  const batchId = params.get('batch')

  const [questions, setQs]    = useState<any[]>([])
  const [current, setCurrent] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)

  const load = async () => {
    setLoading(true)
    const url = batchId
      ? `/api/creator/questions/review?batchId=${batchId}`
      : '/api/creator/questions/review'
    const data: any = await fetchApi(url).catch(() => ({ questions: [] }))
    setQs(data.questions ?? data ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [batchId])

  const decide = async (qId: string, action: 'approve' | 'reject') => {
    setSaving(true)
    try {
      await fetchApi(`/api/creator/questions/${qId}/${action}`, { method: 'POST' })
      setQs(qs => qs.filter(q => q.id !== qId))
      if (current >= questions.length - 1) setCurrent(Math.max(0, questions.length - 2))
    } catch (e: any) {
      alert(e.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0f] text-white">
        <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (questions.length === 0) {
    return (
      <div className="flex flex-col h-screen items-center justify-center bg-[#0a0a0f] text-white text-center">
        <div className="text-5xl mb-4">✅</div>
        <h1 className="text-2xl font-bold mb-2">All Done!</h1>
        <p className="text-gray-400 mb-6">No more questions to review.</p>
        <button onClick={() => router.push('/creator/questions')}
          className="px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-xl transition-colors">
          Back to Batches
        </button>
      </div>
    )
  }

  const q = questions[current]

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => router.push('/creator/questions')} className="text-gray-400 hover:text-white text-sm">
            ← Back
          </button>
          <span className="text-sm text-gray-500">{current + 1} / {questions.length} remaining</span>
        </div>

        <div className="bg-gray-900 border border-white/5 rounded-2xl p-6 mb-6">
          <div className="text-xs text-blue-400 mb-3">{q.sourceType} — AI Quality: {q.aiQualityScore ?? '—'}/10</div>

          <h2 className="text-lg font-semibold mb-4">{q.questionEn ?? q.textEn}</h2>
          {(q.questionTa ?? q.textTa) && (
            <p className="text-gray-400 mb-4">{q.questionTa ?? q.textTa}</p>
          )}

          {/* Options */}
          <div className="space-y-2 mb-4">
            {(['A', 'B', 'C', 'D'] as const).map((opt, idx) => {
              const optText = q.optionsEn?.[idx] ?? q[`option${opt}En`] ?? q.optionsTa?.[idx] ?? ''
              const isCorrect = q.correctOption === opt || q.correctAnswer === opt
              return (
                <div key={opt}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-sm ${
                    isCorrect ? 'border-green-500/40 bg-green-500/10' : 'border-white/5 bg-black/20'
                  }`}>
                  <span className={`font-bold ${isCorrect ? 'text-green-400' : 'text-gray-500'}`}>{opt})</span>
                  {optText}
                  {isCorrect && <span className="ml-auto text-green-400 text-xs">✓ Correct</span>}
                </div>
              )
            })}
          </div>

          {q.explanation && (
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-sm text-blue-300">
              💡 {q.explanation}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => decide(q.id, 'reject')}
            disabled={saving}
            className="flex-1 py-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/20 rounded-xl font-semibold transition-colors disabled:opacity-50"
          >
            ✗ Reject
          </button>
          {current < questions.length - 1 && (
            <button
              onClick={() => setCurrent(c => c + 1)}
              className="px-6 py-3 bg-gray-800 hover:bg-gray-700 border border-white/10 rounded-xl transition-colors"
            >
              Skip →
            </button>
          )}
          <button
            onClick={() => decide(q.id, 'approve')}
            disabled={saving}
            className="flex-1 py-3 bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/20 rounded-xl font-semibold transition-colors disabled:opacity-50"
          >
            ✓ Approve
          </button>
        </div>
      </div>
    </div>
  )
}

export default function ReviewPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center bg-[#0a0a0f] text-white">Loading...</div>}>
      <ReviewContent />
    </Suspense>
  )
}
