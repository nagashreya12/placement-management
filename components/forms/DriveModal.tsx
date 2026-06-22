'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Drive, Company } from '@/types'
import { X, Loader2 } from 'lucide-react'

const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT', 'MBA', 'MCA']

interface Props {
  drive: Drive | null
  onClose: () => void
  onSave: () => void
}

export default function DriveModal({ drive, onClose, onSave }: Props) {
  const supabase = createClient()
  const [companies, setCompanies] = useState<Company[]>([])
  const [form, setForm] = useState({
    company_id: drive?.company_id || '',
    title: drive?.title || '',
    role: drive?.role || '',
    description: drive?.description || '',
    package_lpa: drive?.package_lpa?.toString() || '',
    eligibility_cgpa: drive?.eligibility_cgpa?.toString() || '',
    eligible_departments: drive?.eligible_departments || [] as string[],
    drive_date: drive?.drive_date || '',
    last_date_to_apply: drive?.last_date_to_apply || '',
    status: drive?.status || 'upcoming',
    slots: drive?.slots?.toString() || '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase.from('companies').select('id, name').order('name').then(({ data }) => {
      setCompanies(data as Company[] || [])
      if (!drive && data && data.length > 0) setForm(f => ({ ...f, company_id: data[0].id }))
    })
  }, [])

  const toggleDept = (dept: string) => {
    setForm(f => ({
      ...f,
      eligible_departments: f.eligible_departments.includes(dept)
        ? f.eligible_departments.filter(d => d !== dept)
        : [...f.eligible_departments, dept],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const payload = {
      company_id: form.company_id,
      title: form.title,
      role: form.role,
      description: form.description || null,
      package_lpa: form.package_lpa ? parseFloat(form.package_lpa) : null,
      eligibility_cgpa: form.eligibility_cgpa ? parseFloat(form.eligibility_cgpa) : null,
      eligible_departments: form.eligible_departments.length > 0 ? form.eligible_departments : null,
      drive_date: form.drive_date || null,
      last_date_to_apply: form.last_date_to_apply || null,
      status: form.status,
      slots: form.slots ? parseInt(form.slots) : null,
      updated_at: new Date().toISOString(),
    }

    let error
    if (drive) {
      ({ error } = await supabase.from('drives').update(payload).eq('id', drive.id))
    } else {
      const { data: { user } } = await supabase.auth.getUser()
      ;({ error } = await supabase.from('drives').insert({ ...payload, created_by: user?.id }))
    }

    if (error) { setError(error.message); setLoading(false) }
    else onSave()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">{drive ? 'Edit Drive' : 'Create Drive'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">{error}</div>}

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Company</label>
              <select className="input" required value={form.company_id} onChange={e => setForm({ ...form, company_id: e.target.value })}>
                <option value="">Select company…</option>
                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Drive Title</label>
              <input className="input" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="label">Role / Position</label>
              <input className="input" required placeholder="e.g. Software Engineer" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} />
            </div>
            <div>
              <label className="label">Package (LPA)</label>
              <input className="input" type="number" step="0.5" value={form.package_lpa} onChange={e => setForm({ ...form, package_lpa: e.target.value })} />
            </div>
            <div>
              <label className="label">Min CGPA</label>
              <input className="input" type="number" step="0.1" min="0" max="10" value={form.eligibility_cgpa} onChange={e => setForm({ ...form, eligibility_cgpa: e.target.value })} />
            </div>
            <div>
              <label className="label">Drive Date</label>
              <input className="input" type="date" value={form.drive_date} onChange={e => setForm({ ...form, drive_date: e.target.value })} />
            </div>
            <div>
              <label className="label">Last Date to Apply</label>
              <input className="input" type="date" value={form.last_date_to_apply} onChange={e => setForm({ ...form, last_date_to_apply: e.target.value })} />
            </div>
            <div>
              <label className="label">Slots</label>
              <input className="input" type="number" min="1" value={form.slots} onChange={e => setForm({ ...form, slots: e.target.value })} />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value as any })}>
                <option value="upcoming">Upcoming</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Eligible Departments</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {DEPARTMENTS.map(dept => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => toggleDept(dept)}
                  className={`badge cursor-pointer transition-colors ${
                    form.eligible_departments.includes(dept)
                      ? 'bg-brand-100 text-brand-700 ring-1 ring-brand-400'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Description</label>
            <textarea className="input resize-none" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? <Loader2 size={14} className="animate-spin" /> : null}
              {loading ? 'Saving…' : drive ? 'Save changes' : 'Create drive'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
