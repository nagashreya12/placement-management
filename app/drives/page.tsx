'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Drive } from '@/types'
import { Plus, Search, Calendar, IndianRupee } from 'lucide-react'
import DriveModal from '@/components/forms/DriveModal'
import { format } from 'date-fns'

const STATUS_COLORS: Record<string, string> = {
  upcoming: 'bg-blue-100 text-blue-700',
  ongoing: 'bg-green-100 text-green-700',
  completed: 'bg-gray-100 text-gray-600',
  cancelled: 'bg-red-100 text-red-600',
}

export default function DrivesPage() {
  const supabase = createClient()
  const [drives, setDrives] = useState<Drive[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Drive | null>(null)

  const fetchDrives = async () => {
    setLoading(true)
    let query = supabase
      .from('drives')
      .select('*, companies(name, industry)')
      .order('created_at', { ascending: false })

    if (statusFilter) query = query.eq('status', statusFilter)

    const { data } = await query
    setDrives(data as Drive[] || [])
    setLoading(false)
  }

  useEffect(() => { fetchDrives() }, [statusFilter])

  const filtered = drives.filter(d =>
    d.title.toLowerCase().includes(search.toLowerCase()) ||
    (d.companies as any)?.name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Placement Drives</h1>
          <p className="text-gray-500 text-sm mt-1">{drives.length} total drives</p>
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true) }} className="btn-primary">
          <Plus size={16} /> Create Drive
        </button>
      </div>

      <div className="card p-4 flex gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search drives…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-40" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="upcoming">Upcoming</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="card p-10 text-center text-gray-400">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="card p-10 text-center text-gray-400">No drives found</div>
        ) : filtered.map(drive => (
          <div key={drive.id} className="card p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-gray-900">{drive.title}</h3>
                  <span className={`badge ${STATUS_COLORS[drive.status]}`}>{drive.status}</span>
                </div>
                <p className="text-sm text-gray-500 mt-0.5">
                  {(drive.companies as any)?.name} · {drive.role}
                </p>
                <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                  {drive.package_lpa && (
                    <span className="flex items-center gap-1 text-green-600 font-medium">
                      <IndianRupee size={14} /> {drive.package_lpa} LPA
                    </span>
                  )}
                  {drive.drive_date && (
                    <span className="flex items-center gap-1">
                      <Calendar size={14} /> {format(new Date(drive.drive_date), 'dd MMM yyyy')}
                    </span>
                  )}
                  {drive.eligibility_cgpa && (
                    <span>Min CGPA: {drive.eligibility_cgpa}</span>
                  )}
                  {drive.slots && <span>{drive.slots} slots</span>}
                </div>
                {drive.eligible_departments && drive.eligible_departments.length > 0 && (
                  <div className="flex gap-1 mt-2 flex-wrap">
                    {drive.eligible_departments.map(dept => (
                      <span key={dept} className="badge bg-brand-50 text-brand-600">{dept}</span>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={() => { setEditing(drive); setShowModal(true) }}
                className="text-xs text-brand-600 hover:underline font-medium shrink-0"
              >
                Edit
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <DriveModal
          drive={editing}
          onClose={() => { setShowModal(false); setEditing(null) }}
          onSave={() => { setShowModal(false); setEditing(null); fetchDrives() }}
        />
      )}
    </div>
  )
}
