'use client'
import { useEffect, useState } from 'react'
import { fetchApi } from '@/lib/api'

export default function CreatorQuestionsPage() {
  const [batches, setBatches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    fetchApi('/api/creator/questions/batches')
      .then((d: any) => setBatches(d?.batches ?? d ?? []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const STATUS_COLORS: Record<string, string> = {
    PROCESSING: 'text-yellow-400 bg-yellow-500/10',
    REVIEW:     'text-blue-400 bg-blue-500/10',
    APPROVED:   'text-green-400 bg-green-500/10',
    PARTIAL:    'text-orange-400 bg-orange-500/10',
    FAILED:     'text-red-400 bg-red-500/10',
  }

  return (
    <div className="max-w-5xl mx-auto p-6 text-white">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Question Uploads</h1>
        <div className="flex gap-3">
          <a href="/creator/questions/review"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors">
            Review Pending
          </a>
          <a href="/creator/upload"
            className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-medium transition-colors">
            + Upload Questions
          </a>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : batches.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <div className="text-5xl mb-4">📦</div>
          <p>No upload batches yet. Upload your first set of questions!</p>
          <a href="/creator/upload"
            className="inline-block mt-4 bg-orange-500 text-white px-6 py-2 rounded-xl hover:bg-orange-600 transition-colors">
            Upload Questions
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {batches.map((b: any) => (
            <div key={b.id} className="bg-gray-900 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[b.status] ?? 'text-gray-400 bg-gray-800'}`}>
                      {b.status}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(b.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="flex gap-6 text-sm">
                    <span className="text-gray-400">Source: <span className="text-white">{b.sourceType}</span></span>
                    <span className="text-green-400">✓ {b.totalApproved} approved</span>
                    {b.totalRejected > 0 && <span className="text-red-400">✗ {b.totalRejected} rejected</span>}
                    {b.totalDuplicates > 0 && <span className="text-yellow-400">⊘ {b.totalDuplicates} duplicates</span>}
                  </div>
                </div>
                {b.status === 'REVIEW' && (
                  <a href={`/creator/questions/review?batch=${b.id}`}
                    className="px-3 py-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg text-xs font-medium transition-colors">
                    Review →
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
