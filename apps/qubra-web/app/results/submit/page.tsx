'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { fetchApi } from '@/lib/api'

const TN_DISTRICTS = [
  'Chennai','Coimbatore','Madurai','Tiruchirappalli','Salem','Tirunelveli',
  'Tiruppur','Ranipet','Vellore','Erode','Thoothukkudi','Dindigul','Thanjavur',
  'Kancheepuram','Sivaganga','Virudhunagar','Nagapattinam','Cuddalore','Dharmapuri',
  'Krishnagiri','Namakkal','Perambalur','Ariyalur','Karur','Tiruvannamalai',
  'Villupuram','Kallakurichi','Chengalpattu','Tenkasi','Tirupathur',
  'Ramanathapuram','Pudukkottai','Nilgiris','Mayiladuthurai','Tiruvarur',
  'Kanyakumari','Theni'
]

export default function SubmitResultPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    examName:    '',
    postName:    '',
    district:    '',
    category:    'OC',
    score:       '',
    year:        new Date().getFullYear(),
    testimonial: '',
    allowPublic: true
  })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')

  const submit = async () => {
    if (!form.examName || !form.district) {
      setError('Exam name and district are required.')
      return
    }
    setLoading(true)
    setError('')
    try {
      await fetchApi('/api/results', { method: 'POST', body: JSON.stringify(form) })
      setSubmitted(true)
    } catch (e: any) {
      setError(e.message ?? 'Failed to submit')
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto mt-20 text-center p-8 text-white">
        <div className="text-6xl mb-4">🎉</div>
        <h1 className="text-2xl font-bold mb-2">Submitted!</h1>
        <p className="text-gray-400 mb-8">
          Our team will verify and add you to the Vetri Veeran board within 24 hours.
        </p>
        <a href="/results" className="inline-block bg-yellow-500 text-black px-6 py-3 rounded-xl font-bold">
          View Hall of Fame
        </a>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto p-6 text-white">
      <div className="flex items-center gap-3 mb-6">
        <a href="/results" className="text-gray-400 hover:text-white transition-colors">←</a>
        <h1 className="text-2xl font-bold">Submit Your Exam Result</h1>
      </div>

      <div className="space-y-4">
        {[
          { key: 'examName', label: 'Exam Name *',   type: 'text',   placeholder: 'e.g. TNPSC Group 4' },
          { key: 'postName', label: 'Post Secured',  type: 'text',   placeholder: 'e.g. Junior Assistant' },
          { key: 'score',    label: 'Score (optional)', type: 'number', placeholder: 'e.g. 152.5' },
        ].map(field => (
          <div key={field.key}>
            <label className="text-sm text-gray-400 mb-1 block">{field.label}</label>
            <input
              type={field.type}
              value={(form as any)[field.key]}
              onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
              placeholder={field.placeholder}
              className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-yellow-500 transition-colors"
            />
          </div>
        ))}

        <div>
          <label className="text-sm text-gray-400 mb-1 block">Your District *</label>
          <select
            value={form.district}
            onChange={e => setForm(f => ({ ...f, district: e.target.value }))}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-yellow-500 transition-colors"
          >
            <option value="">Select district</option>
            {TN_DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        <div>
          <label className="text-sm text-gray-400 mb-1 block">Category</label>
          <select
            value={form.category}
            onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-yellow-500 transition-colors"
          >
            {['OC','BC','MBC','SC','ST'].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label className="text-sm text-gray-400 mb-1 block">Your Message to Aspirants</label>
          <textarea
            value={form.testimonial}
            onChange={e => setForm(f => ({ ...f, testimonial: e.target.value }))}
            placeholder="Share your story, tips, how Qubra helped..."
            rows={4}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-yellow-500 transition-colors resize-none"
          />
        </div>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={form.allowPublic}
            onChange={e => setForm(f => ({ ...f, allowPublic: e.target.checked }))}
            className="w-4 h-4 accent-yellow-500"
          />
          <span className="text-sm text-gray-400">Allow my name and result to be publicly shown</span>
        </label>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <button
          onClick={submit}
          disabled={loading}
          className="w-full bg-gradient-to-r from-yellow-500 to-amber-500 text-black py-4 rounded-xl font-bold disabled:opacity-50 transition-all"
        >
          {loading ? '⏳ Submitting...' : 'Submit Result 🎉'}
        </button>
      </div>
    </div>
  )
}
