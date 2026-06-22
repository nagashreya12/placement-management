'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Student } from '@/types'
import { Plus, Search, Download, Filter } from 'lucide-react'
import StudentModal from '@/components/forms/StudentModal'

const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT', 'MBA', 'MCA']

export default function StudentsPage() {
  const supabase = createClient()
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('')
  const [placedFilter, setPlacedFilter] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Student | null>(null)

  const fetchStudents = async () => {
    setLoading(true)
    let query = supabase
      .from('students')
      .select('*, profiles(full_name, email)')
      .order('created_at', { ascending: false })

    if (deptFilter) query = query.eq('department', deptFilter)
    if (placedFilter !== '') query = query.eq('is_placed', placedFilter === 'true')

    const { data } = await query
    setStudents(data as Student[] || [])
    setLoading(false)
  }

  useEffect(() => { fetchStudents() }, [deptFilter, placedFilter])

  const filtered = students.filter(s => {
    const name = (s.profiles as any)?.full_name?.toLowerCase() || ''
    const roll = s.roll_number.toLowerCase()
    const q = search.toLowerCase()
    return name.includes(q) || roll.includes(q)
  })

  const handleSave = () => { setShowModal(false); setEditing(null); fetchStudents() }

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Students</h1>
          <p className="text-gray-500 text-sm mt-1">{students.length} total students</p>
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true) }} className="btn-primary">
          <Plus size={16} /> Add Student
        </button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Search by name or roll number…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="input w-40" value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
          <option value="">All Departments</option>
          {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select className="input w-36" value={placedFilter} onChange={e => setPlacedFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="true">Placed</option>
          <option value="false">Not Placed</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Student</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Roll No.</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Dept</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Batch</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">CGPA</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">Loading…</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">No students found</td></tr>
            ) : filtered.map(student => (
              <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-900">{(student.profiles as any)?.full_name || '—'}</div>
                  <div className="text-xs text-gray-400">{(student.profiles as any)?.email}</div>
                </td>
                <td className="px-4 py-3 text-gray-600">{student.roll_number}</td>
                <td className="px-4 py-3 text-gray-600">{student.department}</td>
                <td className="px-4 py-3 text-gray-600">{student.batch}</td>
                <td className="px-4 py-3 text-gray-600">{student.cgpa ?? '—'}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${student.is_placed ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {student.is_placed ? 'Placed' : 'Not placed'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => { setEditing(student); setShowModal(true) }}
                    className="text-brand-600 hover:underline text-xs font-medium"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <StudentModal
          student={editing}
          onClose={() => { setShowModal(false); setEditing(null) }}
          onSave={handleSave}
        />
      )}
    </div>
  )
}
