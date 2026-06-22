import { createClient } from '@/lib/supabase/server'
import { Users, Building2, Calendar, FileText, TrendingUp, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'

async function getStats(supabase: ReturnType<typeof createClient>) {
  const [students, companies, drives, applications] = await Promise.all([
    supabase.from('students').select('id, is_placed'),
    supabase.from('companies').select('id'),
    supabase.from('drives').select('id, status'),
    supabase.from('applications').select('id, status'),
  ])

  const totalStudents = students.data?.length || 0
  const placedStudents = students.data?.filter(s => s.is_placed).length || 0
  const totalCompanies = companies.data?.length || 0
  const activeDrives = drives.data?.filter(d => ['upcoming', 'ongoing'].includes(d.status)).length || 0
  const totalApplications = applications.data?.length || 0
  const placementRate = totalStudents > 0 ? Math.round((placedStudents / totalStudents) * 100) : 0

  return { totalStudents, placedStudents, totalCompanies, activeDrives, totalApplications, placementRate }
}

export default async function DashboardPage() {
  const supabase = createClient()
  const stats = await getStats(supabase)

  const { data: recentDrives } = await supabase
    .from('drives')
    .select('*, companies(name)')
    .order('created_at', { ascending: false })
    .limit(5)

  const { data: recentApplications } = await supabase
    .from('applications')
    .select('*, students(roll_number, profiles(full_name)), drives(title, companies(name))')
    .order('applied_at', { ascending: false })
    .limit(5)

  const statCards = [
    { label: 'Total Students', value: stats.totalStudents, icon: Users, color: 'bg-blue-50 text-blue-600' },
    { label: 'Students Placed', value: stats.placedStudents, icon: CheckCircle, color: 'bg-green-50 text-green-600' },
    { label: 'Companies', value: stats.totalCompanies, icon: Building2, color: 'bg-purple-50 text-purple-600' },
    { label: 'Active Drives', value: stats.activeDrives, icon: Calendar, color: 'bg-orange-50 text-orange-600' },
    { label: 'Applications', value: stats.totalApplications, icon: FileText, color: 'bg-pink-50 text-pink-600' },
    { label: 'Placement Rate', value: `${stats.placementRate}%`, icon: TrendingUp, color: 'bg-indigo-50 text-indigo-600' },
  ]

  const statusColors: Record<string, string> = {
    upcoming: 'bg-blue-100 text-blue-700',
    ongoing: 'bg-green-100 text-green-700',
    completed: 'bg-gray-100 text-gray-600',
    cancelled: 'bg-red-100 text-red-600',
    applied: 'bg-blue-100 text-blue-700',
    shortlisted: 'bg-yellow-100 text-yellow-700',
    interview: 'bg-purple-100 text-purple-700',
    selected: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-600',
  }

  return (
    <div className="space-y-8 max-w-7xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Placement overview at a glance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
              </div>
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
                <Icon size={20} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between p-5 border-b border-gray-50">
            <h2 className="font-semibold text-gray-900">Recent Drives</h2>
            <Link href="/drives" className="text-brand-600 text-sm hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recentDrives?.length === 0 && (
              <p className="text-gray-400 text-sm p-5">No drives yet.</p>
            )}
            {recentDrives?.map(drive => (
              <div key={drive.id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-gray-900">{drive.title}</p>
                  <p className="text-xs text-gray-400">{(drive.companies as any)?.name}</p>
                </div>
                <div className="flex items-center gap-3">
                  {drive.package_lpa && <span className="text-sm font-semibold text-green-600">₹{drive.package_lpa}L</span>}
                  <span className={`badge ${statusColors[drive.status]}`}>{drive.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between p-5 border-b border-gray-50">
            <h2 className="font-semibold text-gray-900">Recent Applications</h2>
            <Link href="/applications" className="text-brand-600 text-sm hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recentApplications?.length === 0 && (
              <p className="text-gray-400 text-sm p-5">No applications yet.</p>
            )}
            {recentApplications?.map(app => (
              <div key={app.id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-gray-900">{(app.students as any)?.profiles?.full_name}</p>
                  <p className="text-xs text-gray-400">{(app.drives as any)?.title} · {(app.drives as any)?.companies?.name}</p>
                </div>
                <span className={`badge ${statusColors[app.status]}`}>{app.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
