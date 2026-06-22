'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Company } from '@/types'
import { Plus, Search, ExternalLink } from 'lucide-react'
import CompanyModal from '@/components/forms/CompanyModal'

export default function CompaniesPage() {
  const supabase = createClient()
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Company | null>(null)

  const fetchCompanies = async () => {
    setLoading(true)
    const { data } = await supabase.from('companies').select('*').order('name')
    setCompanies(data as Company[] || [])
    setLoading(false)
  }

  useEffect(() => { fetchCompanies() }, [])

  const filtered = companies.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.industry?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Companies</h1>
          <p className="text-gray-500 text-sm mt-1">{companies.length} registered companies</p>
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true) }} className="btn-primary">
          <Plus size={16} /> Add Company
        </button>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Search by name or industry…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-3 text-center py-10 text-gray-400">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="col-span-3 text-center py-10 text-gray-400">No companies found</div>
        ) : filtered.map(company => (
          <div key={company.id} className="card p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center text-brand-600 font-bold text-lg">
                {company.name[0]}
              </div>
              <button
                onClick={() => { setEditing(company); setShowModal(true) }}
                className="text-xs text-brand-600 hover:underline font-medium"
              >
                Edit
              </button>
            </div>
            <h3 className="font-semibold text-gray-900">{company.name}</h3>
            {company.industry && <p className="text-xs text-gray-400 mt-0.5">{company.industry}</p>}
            {company.description && (
              <p className="text-sm text-gray-500 mt-2 line-clamp-2">{company.description}</p>
            )}
            {company.website && (
              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-brand-600 hover:underline mt-3"
              >
                <ExternalLink size={12} /> Website
              </a>
            )}
          </div>
        ))}
      </div>

      {showModal && (
        <CompanyModal
          company={editing}
          onClose={() => { setShowModal(false); setEditing(null) }}
          onSave={() => { setShowModal(false); setEditing(null); fetchCompanies() }}
        />
      )}
    </div>
  )
}
