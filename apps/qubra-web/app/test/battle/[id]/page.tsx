'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { fetchApi, API_BASE_URL } from '@/lib/api'

export default function BattleRoomPage() {
  const { id }    = useParams<{ id: string }>()
  const router    = useRouter()
  const [battle, setBattle]     = useState<any>(null)
  const [myId, setMyId]         = useState<string | null>(null)
  const [current, setCurrent]   = useState(0)
  const [answered, setAnswered] = useState<Set<string>>(new Set())

  // Get current user id
  useEffect(() => {
    fetchApi('/api/auth/me')
      .then((res: any) => setMyId(res?.data?.id ?? res?.id))
      .catch(() => {})
  }, [])

  // SSE + initial state
  useEffect(() => {
    fetchApi(`/api/battle/${id}/result`).then((d: any) => setBattle(d)).catch(console.error)

    const sseUrl = `${API_BASE_URL}/api/battle/${id}/stream`
    const es = new EventSource(sseUrl, { withCredentials: true })

    es.onmessage = (e) => {
      if (e.data.startsWith(':')) return
      try {
        const event = JSON.parse(e.data)
        if (event.type === 'SCORE_UPDATE') {
          setBattle((b: any) => b ? { ...b, challengerScore: event.scores.challenger, opponentScore: event.scores.opponent } : b)
        }
        if (event.type === 'NEXT_QUESTION') setCurrent(event.questionIndex ?? 0)
        if (event.type === 'BATTLE_ENDED') {
          router.push(`/test/battle?result=${id}`)
        }
      } catch {}
    }

    return () => es.close()
  }, [id, router])

  const answer = async (questionId: string, selected: string) => {
    if (answered.has(questionId)) return
    setAnswered(a => new Set([...a, questionId]))
    try {
      await fetchApi(`/api/battle/${id}/answer`, {
        method: 'POST',
        body: JSON.stringify({ questionId, selected })
      })
    } catch (e: any) {
      // remove from answered if API fails
      setAnswered(a => { const n = new Set(a); n.delete(questionId); return n })
    }
  }

  if (!battle) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0f] text-white">
        <div className="text-center">
          <div className="text-5xl mb-4 animate-pulse">⚔️</div>
          <p className="text-gray-400">Connecting to battle...</p>
        </div>
      </div>
    )
  }

  const isChallenger = battle.challengerId === myId
  const myScore      = isChallenger ? battle.challengerScore : battle.opponentScore
  const theirScore   = isChallenger ? battle.opponentScore   : battle.challengerScore
  const q            = battle.questions?.[current]

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0f] text-white">
      {/* Score bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-gray-900/50">
        <div className="text-center">
          <div className="text-2xl font-bold text-orange-400">{myScore ?? 0}</div>
          <div className="text-xs text-gray-500">You</div>
        </div>
        <div className="text-center">
          <div className="text-sm text-gray-500">Q {current + 1} / {battle.questions?.length ?? '?'}</div>
          <div className="text-xs text-gray-600 mt-0.5">Battle Mode ⚔️</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-400">{theirScore ?? 0}</div>
          <div className="text-xs text-gray-500">Opponent</div>
        </div>
      </div>

      {/* Question */}
      {q ? (
        <div className="flex-1 overflow-y-auto p-8 max-w-2xl mx-auto w-full">
          <p className="text-lg font-medium mb-8 leading-relaxed">
            {q.questionEn ?? q.textEn}
          </p>
          <div className="space-y-3">
            {(['A', 'B', 'C', 'D'] as const).map((opt, idx) => {
              const optText = q.optionsEn?.[idx] ?? q[`option${opt}En`] ?? q.optionsTa?.[idx] ?? ''
              const isAnswered = answered.has(q.id)
              return (
                <button
                  key={opt}
                  onClick={() => answer(q.id, opt)}
                  disabled={isAnswered}
                  className={`w-full text-left p-4 rounded-xl border transition-all
                    ${isAnswered ? 'opacity-50 cursor-not-allowed' : 'hover:border-gray-500'}
                    border-gray-700`}
                >
                  <span className="font-bold text-gray-400 mr-3">{opt})</span>
                  {optText}
                </button>
              )
            })}
          </div>
          {answered.has(q.id) && (
            <p className="text-center text-gray-500 mt-6 text-sm">Waiting for opponent...</p>
          )}
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-500">
          Waiting for next question...
        </div>
      )}
    </div>
  )
}
