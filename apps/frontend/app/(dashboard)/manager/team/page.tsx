'use client'

import { useEffect, useState } from 'react'
import { Users, Map } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { RequestStatusBadge } from '@/components/ui/Badge'
import { PageLoader, TableSkeleton } from '@/components/ui/Spinner'
import { Header } from '@/components/layout/Header'
import { EmptyState } from '@/components/ui/Alert'
import api from '@/lib/api'
import { TravelRequest } from '@/lib/types'
import { formatDateRange } from '@/lib/utils'

export default function ManagerTeamPage() {
  const [requests, setRequests] = useState<TravelRequest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/travel-requests')
      .then(r => setRequests(r.data))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="p-6 space-y-5">
      <Header title="Team Travel" subtitle="All travel requests from your team members" />

      <Card padding={false}>
        {loading ? (
          <TableSkeleton rows={5} />
        ) : requests.length === 0 ? (
          <EmptyState icon={<Users className="w-5 h-5" />} title="No team requests" description="Your team hasn't submitted any travel requests yet." />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80">
                {['Employee', 'Destination', 'Dates', 'Type', 'Status'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-slate-500 px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.map(r => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{(r as any).employee?.firstName} {(r as any).employee?.lastName}</p>
                    <p className="text-xs text-slate-400">{(r as any).employee?.employeeId}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{r.destinations?.[0] ?? '—'}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{r.startDate ? formatDateRange(r.startDate, r.endDate) : '—'}</td>
                  <td className="px-4 py-3 text-slate-500">{r.travelType}</td>
                  <td className="px-4 py-3"><RequestStatusBadge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  )
}
