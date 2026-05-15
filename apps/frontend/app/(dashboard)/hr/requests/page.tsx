'use client'

import { useEffect, useState } from 'react'
import { Search, FileText } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { RequestStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { TableSkeleton } from '@/components/ui/Spinner'
import { Header } from '@/components/layout/Header'
import { EmptyState } from '@/components/ui/Alert'
import { TripDetailModal, TripDetail } from '@/components/ui/TripDetailModal'
import api from '@/lib/api'
import { TravelRequest } from '@/lib/types'
import { formatDate } from '@/lib/utils'

export default function HrRequestsPage() {
  const [requests, setRequests] = useState<TravelRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<TripDetail | null>(null)

  useEffect(() => {
    api.get('/travel-requests').then(r => setRequests(r.data)).finally(() => setLoading(false))
  }, [])

  const filtered = requests.filter(r =>
    r.destinations?.[0]?.toLowerCase().includes(search.toLowerCase()) ||
    (r as any).employee?.firstName?.toLowerCase().includes(search.toLowerCase()) ||
    r.travelType?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 space-y-5">
      <Header title="All Requests" subtitle="Every travel request across the organisation" />

      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search requests…"
          className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>

      <Card padding={false}>
        {loading ? (
          <TableSkeleton rows={6} />
        ) : filtered.length === 0 ? (
          <EmptyState icon={<FileText className="w-5 h-5" />} title="No requests found" />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80">
                {['Employee', 'Destination', 'Type', 'Submitted', 'Status'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-slate-500 px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(r => (
                <tr key={r.id} onClick={() => setSelected(r as any)} className="hover:bg-slate-50 transition-colors cursor-pointer">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{(r as any).employee?.firstName} {(r as any).employee?.lastName}</p>
                    <p className="text-xs text-slate-400">{(r as any).employee?.department}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{r.destinations?.[0] ?? '\u2014'}</td>
                  <td className="px-4 py-3 text-slate-500">{r.travelType}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{formatDate(r.createdAt)}</td>
                  <td className="px-4 py-3"><RequestStatusBadge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      <TripDetailModal
        open={!!selected}
        onClose={() => setSelected(null)}
        trip={selected}
        footer={<Button variant="outline" onClick={() => setSelected(null)}>Close</Button>}
      />
    </div>
  )
}
