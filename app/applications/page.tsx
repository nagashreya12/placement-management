'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Application } from '@/types'
import { Search } from 'lucide-react'
import { format } from 'date-fns'

const STATUS_COLORS: Record<string, string> = {
  applied: 'bg-blue-100 text-blue-700',
  shortlisted: 'bg-yellow-100 text-yellow-700',
  interview: 'bg-purple-100 text-purple-700',
  selected: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-600',
}

const STATUSES = ['applied', 'shortlisted', 'interview', 'selected', 'rejected']

export default function ApplicationsPage() {
  const supabase = createClient()
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [updating, setUpdating] = useState<string | null>(null)

  const fetchApplications = async () => {
    setLoading(true)
    let query = supabase
      .from('applications')
      .select('*, students(roll_number, profiles(full_name)), drives(title, companies(name))')
      .order('applied_at', { ascending: false })

    if (statusFilter) query = query.eq('status', statusFilter)

    const { data } = await query
    setApplications(data as Application[] || [])
    setLoading(false)
  }

  useEffect(() => { fetchApplications() }, [statusFilter])

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id)
    await supabase.from('applications').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    setApplications(prev => prev.map(a => a.id === id ? { ...a, status: status as any } : a))
    setUpdating(null)
  }

  const filtered = applications.filter(a => {
    const studentName = (a.students as any)?.profiles?.full_name?.toLowerCase() || ''
    const driveTitle = (a.drives as any)?.title?.toLowerCase() || ''
    const company = (a.drives as any)?.companies?.name?.toLowerCase() || ''
    const q = search.toLowerCase()
    return studentName.includes(q) || driveTitle.includes(q) || company.includes(q)
  })

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
        <p className="text-gray-500 text-sm mt-1">{applications.length} total applications</p>
      </div>

      <div className="card p-4 flex gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search by student, drive or company…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-40" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Student</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Drive / Company</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Applied On</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
              <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={5} className="text-center py-10 text-gray-400">Loading…</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-10 text-gray-400">No applications found</td></tr>
            ) : filtered.map(app => (
              <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-900">{(app.students as any)?.profiles?.full_name || '—'}</div>
                  <div className="text-xs text-gray-400">{(app.students as any)?.roll_number}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="text-gray-900">{(app.drives as any)?.title}</div>
                  <div className="text-xs text-gray-400">{(app.drives as any)?.companies?.name}</div>
                </td>
                <td className="px-4 py-3 text-gray-500">
                  {format(new Date(app.applied_at), 'dd MMM yyyy')}
                </td>
                <td className="px-4 py-3">
                  <span className={`badge ${STATUS_COLORS[app.status]}`}>{app.status}</span>
                </td>
                <td className="px-4 py-3">
                  <select
                    className="input py-1 text-xs w-32"
                    value={app.status}
                    disabled={updating === app.id}
                    onChange={e => updateStatus(app.id, e.target.value)}
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
