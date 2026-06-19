'use client'
import { useEffect, useState } from 'react'
import { fetchApi } from '@/lib/api'

export default function ResultsPage() {
  const [results, setResults] = useState<any[]>([])
  const [filter, setFilter]   = useState({ examId: '', district: '', year: String(new Date().getFullYear()) })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (filter.examId)   params.set('examId', filter.examId)
    if (filter.district) params.set('district', filter.district)
    if (filter.year)     params.set('year', filter.year)
    fetchApi(`/api/results?${params}`)
      .then((d: any) => setResults(d.results ?? []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [filter])

  return (
    <div className="max-w-5xl mx-auto p-6 text-white">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-2">🏆 Vetri Veeran</h1>
        <p className="text-gray-400">வெற்றி வீரன் — Qubra students who cleared their exam</p>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-8 flex-wrap">
        {['2024', '2023', '2022', '2021'].map(y => (
          <button key={y} onClick={() => setFilter(f => ({ ...f, year: y }))}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              filter.year === y ? 'bg-yellow-500 text-black' : 'bg-gray-900 text-gray-400 hover:bg-gray-800'
            }`}>
            {y}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <div className="text-6xl mb-4">🏆</div>
          <p>No results yet for this filter. Be the first!</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((v: any) => (
            <div key={v.id} className="bg-gray-900 border border-yellow-500/20 rounded-2xl p-5 hover:border-yellow-500/40 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-500 to-amber-500 flex items-center justify-center text-xl font-bold text-black">
                  {v.user?.fullName?.[0] ?? 'V'}
                </div>
                <div>
                  <div className="font-semibold">{v.user?.fullName}</div>
                  <div className="text-xs text-gray-500">{v.district} · {v.category}</div>
                </div>
              </div>
              <div className="text-sm font-semibold text-yellow-400 mb-1">{v.examName}</div>
              {v.postName && <div className="text-xs text-gray-400 mb-2">{v.postName}</div>}
              {v.testimonial && (
                <p className="text-xs text-gray-500 italic">&quot;{v.testimonial}&quot;</p>
              )}
              <div className="mt-3 text-xs text-gray-600">{v.year}</div>
            </div>
          ))}
        </div>
      )}

      <div className="text-center mt-12">
        <a href="/results/submit"
          className="inline-block bg-gradient-to-r from-yellow-500 to-amber-500 text-black px-6 py-3 rounded-xl font-bold hover:from-yellow-600 hover:to-amber-600 transition-all">
          Submit Your Result 🎉
        </a>
      </div>
    </div>
  )
}
