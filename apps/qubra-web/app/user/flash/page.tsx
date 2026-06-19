'use client'
import { useEffect, useState } from 'react'
import { fetchApi } from '@/lib/api'

export default function FlashHistoryPage() {
  const [history, setHistory]   = useState<any[]>([])
  const [leaderboard, setLb]    = useState<any[]>([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    Promise.all([
      fetchApi('/api/flash/history'),
      fetchApi('/api/flash/leaderboard'),
    ]).then(([h, l]: any) => {
      setHistory(h?.attempts ?? h ?? [])
      setLb(l?.entries ?? l ?? [])
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const avgScore = history.length
    ? Math.round(history.reduce((s: number, a: any) => s + (a.score ?? 0), 0) / history.length)
    : 0
  const streak30  = history.slice(0, 30).filter((a: any) => (a.score ?? 0) > 0).length
  const perfects  = history.filter((a: any) => a.isPerfect).length

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0f]">
        <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6 text-white">
      <h1 className="text-2xl font-bold mb-6">Flash Challenge ⚡</h1>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Average Score', value: `${avgScore}/10`, color: 'text-orange-400' },
          { label: 'Days This Month', value: streak30, color: 'text-blue-400' },
          { label: 'Perfect Scores', value: perfects, color: 'text-yellow-400' },
        ].map(s => (
          <div key={s.label} className="bg-gray-900 rounded-2xl p-5 text-center border border-white/5">
            <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-gray-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <a href="/test/flash"
        className="block w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white text-center py-4 rounded-2xl font-bold text-lg mb-8 hover:from-orange-600 hover:to-amber-600 transition-all shadow-lg shadow-orange-500/20">
        Take Today&apos;s Challenge →
      </a>

      <div className="grid md:grid-cols-2 gap-6">
        {/* History */}
        <div>
          <h2 className="font-semibold mb-3 text-gray-300">Last 30 Days</h2>
          {history.length === 0
            ? <p className="text-gray-600 text-sm">No attempts yet — take today&apos;s challenge!</p>
            : (
              <div className="space-y-2">
                {history.map((a: any) => (
                  <div key={a.id} className="flex justify-between items-center bg-gray-900 rounded-xl px-4 py-3 border border-white/5">
                    <span className="text-sm text-gray-400">
                      {new Date(a.submittedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                    <span className="font-bold">{a.score}/10</span>
                    <span className="text-xs text-orange-400">+{a.qubitEarned} ◆</span>
                    {a.isPerfect && <span className="text-yellow-400 text-xs">PERFECT</span>}
                  </div>
                ))}
              </div>
            )}
        </div>

        {/* Leaderboard */}
        <div>
          <h2 className="font-semibold mb-3 text-gray-300">Today&apos;s Top 10</h2>
          {leaderboard.length === 0
            ? <p className="text-gray-600 text-sm">No results yet for today.</p>
            : (
              <div className="space-y-2">
                {leaderboard.slice(0, 10).map((entry: any, i: number) => (
                  <div key={entry.userId ?? i} className="flex items-center gap-3 bg-gray-900 rounded-xl px-4 py-3 border border-white/5">
                    <span className={`w-6 text-center font-bold text-sm
                      ${i === 0 ? 'text-yellow-400' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-amber-600' : 'text-gray-500'}`}>
                      {i + 1}
                    </span>
                    <span className="flex-1 text-sm">{entry.name ?? entry.userId?.slice(0, 8)}</span>
                    <span className="font-bold text-sm">{entry.score}/10</span>
                  </div>
                ))}
              </div>
            )}
        </div>
      </div>
    </div>
  )
}
