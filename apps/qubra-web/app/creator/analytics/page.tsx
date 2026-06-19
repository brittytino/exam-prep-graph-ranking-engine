'use client'
import { useEffect, useState } from 'react'
import { fetchApi } from '@/lib/api'

export default function CreatorAnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null)
  const [earnings, setEarnings]   = useState<any>(null)
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    Promise.all([
      fetchApi('/api/creator/analytics'),
      fetchApi('/api/creator/earnings')
    ]).then(([a, e]: any) => {
      setAnalytics(a)
      setEarnings(e)
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0f] text-white">
        <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const stats = [
    { label: 'Total Materials',   value: analytics?.totalMaterials ?? 0,     icon: '📚' },
    { label: 'Total Sales',       value: analytics?.totalSales ?? 0,         icon: '💳' },
    { label: 'Total Views',       value: analytics?.totalViews ?? 0,         icon: '👁️'  },
    { label: 'Questions Uploaded',value: analytics?.questionsUploaded ?? 0,  icon: '❓' },
  ]

  const earned    = earnings?.totalEarned ?? earnings?.summary?.totalEarned ?? 0
  const available = earnings?.available ?? earnings?.summary?.available ?? 0

  return (
    <div className="max-w-5xl mx-auto p-6 text-white">
      <h1 className="text-2xl font-bold mb-6">Creator Analytics</h1>

      {/* Earnings summary */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-gradient-to-br from-orange-500/20 to-amber-500/20 border border-orange-500/30 rounded-2xl p-6">
          <div className="text-xs text-orange-300 mb-2">Total Earned</div>
          <div className="text-3xl font-bold">₹{((earned) / 100).toFixed(2)}</div>
        </div>
        <div className="bg-gradient-to-br from-green-500/10 to-teal-500/10 border border-green-500/20 rounded-2xl p-6">
          <div className="text-xs text-green-300 mb-2">Available to Withdraw</div>
          <div className="text-3xl font-bold">₹{((available) / 100).toFixed(2)}</div>
          {available >= 500 && (
            <a href="/creator/earnings" className="text-xs text-green-400 mt-2 inline-block hover:underline">
              Request Withdrawal →
            </a>
          )}
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map(s => (
          <div key={s.label} className="bg-gray-900 border border-white/5 rounded-2xl p-4 text-center">
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className="text-2xl font-bold">{s.value.toLocaleString()}</div>
            <div className="text-xs text-gray-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Top materials */}
      {analytics?.topMaterials?.length > 0 && (
        <>
          <h2 className="font-semibold mb-3">Top Performing Materials</h2>
          <div className="space-y-3">
            {analytics.topMaterials.map((m: any) => (
              <div key={m.id} className="flex items-center justify-between bg-gray-900 border border-white/5 rounded-xl px-4 py-3">
                <div>
                  <div className="font-medium text-sm">{m.titleTa ?? m.titleEn ?? 'Untitled'}</div>
                  <div className="text-xs text-gray-500">{m.purchases} sales · {m.views} views</div>
                </div>
                <div className="text-orange-400 font-semibold text-sm">₹{(m.revenue / 100).toFixed(2)}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
