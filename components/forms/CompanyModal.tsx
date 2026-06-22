'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Company } from '@/types'
import { X, Loader2 } from 'lucide-react'

interface Props {
  company: Company | null
  onClose: () => void
  onSave: () => void
}

export default function CompanyModal({ company, onClose, onSave }: Props) {
  const supabase = createClient()
  const [form, setForm] = useState({
    name: company?.name || '',
    industry: company?.industry || '',
    website: company?.website || '',
    description: company?.description || '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const payload = {
      name: form.name,
      industry: form.industry || null,
      website: form.website || null,
      description: form.description || null,
    }

    let error
    if (company) {
      ({ error } = await supabase.from('companies').update(payload).eq('id', company.id))
    } else {
      const { data: { user } } = await supabase.auth.getUser()
      ;({ error } = await supabase.from('companies').insert({ ...payload, created_by: user?.id }))
    }

    if (error) { setError(error.message); setLoading(false) }
    else onSave()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-md">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">{company ? 'Edit Company' : 'Add Company'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">{error}</div>}
          <div>
            <label className="label">Company Name</label>
            <input className="input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">Industry</label>
            <input className="input" placeholder="e.g. Software, Finance…" value={form.industry} onChange={e => setForm({ ...form, industry: e.target.value })} />
          </div>
          <div>
            <label className="label">Website</label>
            <input className="input" type="url" placeholder="https://…" value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input resize-none" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? <Loader2 size={14} className="animate-spin" /> : null}
              {loading ? 'Saving…' : company ? 'Save changes' : 'Add company'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
