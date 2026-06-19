'use client'
import { useEffect, useState } from 'react'
import { fetchApi } from '@/lib/api'

export default function ProfilePage() {
  const [user, setUser]         = useState<any>(null)
  const [stats, setStats]       = useState<any>(null)
  const [achievements, setAch]  = useState<any[]>([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    Promise.all([
      fetchApi('/api/auth/me'),
      fetchApi('/api/analytics'),
      fetchApi('/api/achievements/my'),
    ]).then(([u, s, a]: any) => {
      setUser(u?.data ?? u)
      setStats(s)
      setAch(a?.earned ?? [])
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0f]">
        <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto p-6 text-white">
      {/* Profile header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-3xl font-bold shadow-lg shadow-orange-500/20">
          {user?.fullName?.[0] ?? 'Q'}
        </div>
        <div>
          <h1 className="text-2xl font-bold">{user?.fullName ?? 'Student'}</h1>
          <p className="text-gray-400 text-sm">
            {user?.district ?? 'Tamil Nadu'} · {user?.category ?? 'OC'}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-orange-400 font-semibold">◆ {user?.qubitBalance ?? 0}</span>
            <span className="text-gray-600">Qubits</span>
          </div>
        </div>
      </div>

      {/* Achievements strip */}
      {achievements.length > 0 && (
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {achievements.map((a: any) => (
            <div key={a.id} className="flex-shrink-0 bg-gray-900 rounded-xl p-3 text-center w-20 border border-white/5">
              <div className="text-2xl">{a.iconEmoji ?? '🏆'}</div>
              <div className="text-xs text-gray-500 mt-1 leading-tight">{a.title}</div>
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Tests Taken',      value: stats.totalTests ?? 0 },
            { label: 'Average Accuracy', value: `${stats.averageAccuracy ?? 0}%` },
            { label: 'Day Streak 🔥',    value: stats.currentStreak ?? 0 },
            { label: 'Study Time',       value: `${stats.totalStudyHours ?? 0}h` },
          ].map(s => (
            <div key={s.label} className="bg-gray-900 rounded-2xl p-4 border border-white/5">
              <div className="text-2xl font-bold">{s.value}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      <a href="/user/settings"
        className="block mt-8 text-center py-3 bg-gray-900 hover:bg-gray-800 border border-white/10 rounded-xl text-sm text-gray-400 transition-colors">
        ⚙️ Edit Profile & Settings
      </a>
    </div>
  )
}
