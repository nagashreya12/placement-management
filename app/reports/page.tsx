'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'

const COLORS = ['#4f46e5', '#7c3aed', '#db2777', '#ea580c', '#16a34a', '#0891b2', '#ca8a04', '#dc2626']

export default function ReportsPage() {
  const supabase = createClient()
  const [deptData, setDeptData] = useState<any[]>([])
  const [statusData, setStatusData] = useState<any[]>([])
  const [packageData, setPackageData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const [students, applications, drives] = await Promise.all([
        supabase.from('students').select('department, is_placed, batch'),
        supabase.from('applications').select('status'),
        supabase.from('drives').select('package_lpa, companies(name)').not('package_lpa', 'is', null),
      ])

      if (students.data) {
        const deptMap: Record<string, { total: number; placed: number }> = {}
        students.data.forEach(s => {
          if (!deptMap[s.department]) deptMap[s.department] = { total: 0, placed: 0 }
          deptMap[s.department].total++
          if (s.is_placed) deptMap[s.department].placed++
        })
        setDeptData(Object.entries(deptMap).map(([dept, v]) => ({ dept, ...v })))
      }

      if (applications.data) {
        const statusMap: Record<string, number> = {}
        applications.data.forEach(a => {
          statusMap[a.status] = (statusMap[a.status] || 0) + 1
        })
        setStatusData(Object.entries(statusMap).map(([name, value]) => ({ name, value })))
      }

      if (drives.data) {
        setPackageData(
          drives.data
            .filter(d => d.package_lpa)
            .slice(0, 10)
            .map(d => ({ name: (d.companies as any)?.name || 'Unknown', package: d.package_lpa }))
        )
      }

      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="text-gray-400 py-20 text-center">Loading reports…</div>

  return (
    <div className="space-y-8 max-w-7xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">Visual breakdown of placement data</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Placement by Department</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={deptData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="dept" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="total" name="Total" fill="#e0e7ff" radius={[4, 4, 0, 0]} />
              <Bar dataKey="placed" name="Placed" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Application Status Distribution</h2>
          {statusData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-gray-400">No application data</div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card p-6 lg:col-span-2">
          <h2 className="font-semibold text-gray-900 mb-4">Package Offered by Company (LPA)</h2>
          {packageData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-gray-400">No package data</div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={packageData} margin={{ top: 0, right: 0, left: -20, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-30} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 11 }} unit=" L" />
                <Tooltip formatter={(v: any) => `₹${v} LPA`} />
                <Bar dataKey="package" name="Package (LPA)" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  )
}
