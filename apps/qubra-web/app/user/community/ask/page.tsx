'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { fetchApi } from '@/lib/api'

export default function AskDoubtPage() {
  const router = useRouter()
  const [form, setForm]     = useState({ title: '', body: '', topicId: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')

  const submit = async () => {
    if (!form.title || !form.body) {
      setError('Please fill in both the title and the doubt description.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res: any = await fetchApi('/api/community/doubts', {
        method: 'POST',
        body: JSON.stringify(form)
      })
      router.push(`/user/community/${res.id}`)
    } catch (e: any) {
      setError(e.message ?? 'Failed to post doubt')
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6 text-white">
      <div className="flex items-center gap-3 mb-6">
        <a href="/user/community" className="text-gray-400 hover:text-white transition-colors">←</a>
        <h1 className="text-2xl font-bold">Ask a Doubt</h1>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Short Title *</label>
          <input
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            placeholder="What is your doubt? (keep it short)"
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-orange-500 transition-colors"
          />
        </div>

        <div>
          <label className="text-sm text-gray-400 mb-1 block">Describe Your Doubt *</label>
          <textarea
            value={form.body}
            onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
            placeholder="Describe your doubt in detail... (Tamil or English)"
            rows={6}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-orange-500 transition-colors resize-none"
          />
        </div>

        <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 text-sm text-indigo-300">
          💡 Our AI will attempt to answer immediately. If unsure, your doubt goes to the community.
        </div>

        {error && (
          <p className="text-red-400 text-sm">{error}</p>
        )}

        <button
          onClick={submit}
          disabled={loading || !form.title || !form.body}
          className="w-full bg-orange-500 hover:bg-orange-600 text-white py-4 rounded-xl font-bold disabled:opacity-50 transition-colors"
        >
          {loading ? '⏳ Posting & getting AI answer...' : 'Post Doubt'}
        </button>
      </div>
    </div>
  )
}
