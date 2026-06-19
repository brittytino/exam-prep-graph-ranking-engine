'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { fetchApi } from '@/lib/api'

export default function TestResultPage() {
  const { id }   = useParams<{ id: string }>()
  const router   = useRouter()
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchApi(`/api/tests/${id}/result`)
      .then((d: any) => setResult(d))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0f] text-white">
        <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!result) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0f] text-white">
        Result not found.
      </div>
    )
  }

  const pct      = Math.round((result.correctAnswers / result.totalQuestions) * 100)
  const isPassed = pct >= 50

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col items-center justify-center p-6">
      <div className="max-w-xl w-full">
        {/* Score circle */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-32 h-32 rounded-full
            bg-gradient-to-br from-orange-500 to-amber-500 text-4xl font-black shadow-2xl shadow-orange-500/30 mb-4">
            {pct}%
          </div>
          <h1 className="text-2xl font-bold">{isPassed ? '✅ Great Job!' : '📝 Keep Practising!'}</h1>
          <p className="text-gray-400 mt-1">
            {result.correctAnswers}/{result.totalQuestions} correct
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Correct',  value: result.correctAnswers,                        color: 'text-green-400' },
            { label: 'Incorrect', value: result.totalQuestions - result.correctAnswers, color: 'text-red-400'   },
            { label: 'Qubits',   value: `+${result.qubitEarned ?? 0} ◆`,            color: 'text-orange-400' },
          ].map(s => (
            <div key={s.label} className="bg-gray-900 border border-white/5 rounded-2xl p-4 text-center">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-gray-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Topic breakdown */}
        {result.topicBreakdown?.length > 0 && (
          <div className="bg-gray-900 border border-white/5 rounded-2xl p-5 mb-6">
            <h2 className="font-semibold mb-3">Topic Breakdown</h2>
            {result.topicBreakdown.map((t: any) => (
              <div key={t.topicId} className="flex items-center gap-3 mb-2">
                <span className="flex-1 text-sm text-gray-300">{t.topicName}</span>
                <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-orange-500 rounded-full" style={{ width: `${t.accuracy}%` }} />
                </div>
                <span className="text-xs text-gray-400 w-10 text-right">{t.accuracy}%</span>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => router.push('/user/tests')}
            className="flex-1 py-3 bg-gray-900 border border-white/10 hover:bg-gray-800 rounded-xl text-sm transition-colors"
          >
            View All Tests
          </button>
          <button
            onClick={() => router.push(`/test/mock/${id}`)}
            className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-semibold transition-colors"
          >
            Retry Test
          </button>
        </div>
      </div>
    </div>
  )
}
