'use client'
import { useEffect, useState } from 'react'
import { fetchApi } from '@/lib/api'

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<{ earned: any[]; locked: any[] }>({ earned: [], locked: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchApi('/api/achievements/my')
      .then((data: any) => setAchievements(data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const share = async (id: string) => {
    try {
      const res: any = await fetchApi(`/api/achievements/share/${id}`, { method: 'POST' })
      if (res.shareCardUrl) window.open(res.shareCardUrl, '_blank')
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

  return (
    <div className="max-w-4xl mx-auto p-6 text-white">
      <h1 className="text-2xl font-bold mb-2">Achievements 🏆</h1>
      <p className="text-gray-400 mb-8">
        {achievements.earned.length} earned · {achievements.locked.length} locked
      </p>

      {achievements.earned.length > 0 && (
        <>
          <h2 className="font-semibold mb-4 text-green-400">Earned</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
            {achievements.earned.map((a: any) => (
              <div key={a.id} className="bg-gray-900 border border-green-500/20 rounded-2xl p-4 text-center hover:border-green-500/40 transition-colors">
                <div className="text-4xl mb-2">{a.iconEmoji ?? '🏆'}</div>
                <div className="font-semibold text-sm">{a.title}</div>
                <div className="text-xs text-gray-500 mt-1">{a.description}</div>
                {a.qubitReward > 0 && (
                  <div className="text-xs text-orange-400 mt-2">+{a.qubitReward} ◆</div>
                )}
                <button
                  onClick={() => share(a.id)}
                  className="mt-3 text-xs text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Share →
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {achievements.locked.length > 0 && (
        <>
          <h2 className="font-semibold mb-4 text-gray-600">Locked</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {achievements.locked.map((a: any) => (
              <div key={a.id} className="bg-gray-900/50 border border-gray-800 rounded-2xl p-4 text-center opacity-50">
                <div className="text-4xl mb-2 grayscale">{a.iconEmoji ?? '🔒'}</div>
                <div className="font-semibold text-sm text-gray-500">{a.title}</div>
                <div className="text-xs text-gray-600 mt-1">{a.description}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {achievements.earned.length === 0 && achievements.locked.length === 0 && (
        <div className="text-center py-20 text-gray-500">
          <div className="text-6xl mb-4">🏆</div>
          <p>Complete challenges to earn achievements!</p>
        </div>
      )}
    </div>
  )
}
