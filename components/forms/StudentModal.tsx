'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Student } from '@/types'
import { X, Loader2 } from 'lucide-react'

const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT', 'MBA', 'MCA']

interface Props {
  student: Student | null
  onClose: () => void
  onSave: () => void
}

export default function StudentModal({ student, onClose, onSave }: Props) {
  const supabase = createClient()
  const [form, setForm] = useState({
    roll_number: student?.roll_number || '',
    department: student?.department || 'CSE',
    batch: student?.batch?.toString() || new Date().getFullYear().toString(),
    cgpa: student?.cgpa?.toString() || '',
    phone: student?.phone || '',
    skills: student?.skills?.join(', ') || '',
    is_placed: student?.is_placed || false,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const payload = {
      roll_number: form.roll_number,
      department: form.department,
      batch: parseInt(form.batch),
      cgpa: form.cgpa ? parseFloat(form.cgpa) : null,
      phone: form.phone || null,
      skills: form.skills ? form.skills.split(',').map(s => s.trim()).filter(Boolean) : null,
      is_placed: form.is_placed,
      updated_at: new Date().toISOString(),
    }

    let error
    if (student) {
      ({ error } = await supabase.from('students').update(payload).eq('id', student.id))
    } else {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setError('Not authenticated'); setLoading(false); return }
      ;({ error } = await supabase.from('students').insert({ ...payload, user_id: user.id }))
    }

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      onSave()
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">{student ? 'Edit Student' : 'Add Student'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">{error}</div>}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Roll Number</label>
              <input className="input" required value={form.roll_number} onChange={e => setForm({ ...form, roll_number: e.target.value })} />
            </div>
            <div>
              <label className="label">Department</label>
              <select className="input" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Batch Year</label>
              <input className="input" type="number" min="2000" max="2030" required value={form.batch} onChange={e => setForm({ ...form, batch: e.target.value })} />
            </div>
            <div>
              <label className="label">CGPA</label>
              <input className="input" type="number" step="0.01" min="0" max="10" value={form.cgpa} onChange={e => setForm({ ...form, cgpa: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="label">Skills (comma-separated)</label>
            <input className="input" placeholder="React, Node.js, Python…" value={form.skills} onChange={e => setForm({ ...form, skills: e.target.value })} />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_placed"
              checked={form.is_placed}
              onChange={e => setForm({ ...form, is_placed: e.target.checked })}
              className="w-4 h-4 text-brand-600 rounded"
            />
            <label htmlFor="is_placed" className="text-sm text-gray-700">Mark as placed</label>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? <Loader2 size={14} className="animate-spin" /> : null}
              {loading ? 'Saving…' : student ? 'Save changes' : 'Add student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
