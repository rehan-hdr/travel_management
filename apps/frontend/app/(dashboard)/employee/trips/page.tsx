'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Map, Plus, Filter, Search, ChevronRight, Plane } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { RequestStatusBadge } from '@/components/ui/Badge'
import { PageLoader, TableSkeleton } from '@/components/ui/Spinner'
import { Header } from '@/components/layout/Header'
import { EmptyState } from '@/components/ui/Alert'
import api from '@/lib/api'
import { TravelRequest } from '@/lib/types'
import { formatDateRange, getTripTypeLabel } from '@/lib/utils'

export default function EmployeeTripsPage() {
  const [trips, setTrips] = useState<TravelRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const router = useRouter()

  useEffect(() => {
    api.get('/travel-requests')
      .then(r => setTrips(r.data))
      .finally(() => setLoading(false))
  }, [])

  const filtered = trips.filter(t =>
    (t.destinations?.[0] ?? '').toLowerCase().includes(search.toLowerCase()) ||
    t.purpose?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 space-y-5">
      <Header title="My Trips" subtitle="All your travel requests" />

      <div className="flex items-center justify-between gap-4">
        <div className="relative max-w-xs w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search destination…"
            className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
        <Link href="/employee/trips/new">
          <Button size="sm" className="gap-2 shrink-0">
            <Plus className="w-4 h-4" />New Request
          </Button>
        </Link>
      </div>

      <Card padding={false}>
        {loading ? (
          <TableSkeleton rows={5} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Plane className="w-5 h-5" />}
            title={search ? 'No matching trips' : 'No trips yet'}
            description={search ? 'Try a different search term.' : 'Submit your first travel request to get started.'}
            action={!search && <Link href="/employee/trips/new"><Button size="sm" className="gap-2"><Plus className="w-4 h-4" />New Request</Button></Link>}
          />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80">
                {['Destination', 'Dates', 'Type', 'Status', ''].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-slate-500 px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(trip => (
                <tr
                  key={trip.id}
                  onClick={() => router.push(`/employee/trips/${trip.id}`)}
                  className="hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-slate-800">{trip.destinations?.[0]}</td>
                  <td className="px-4 py-3 text-slate-500">{formatDateRange(trip.startDate, trip.endDate)}</td>
                  <td className="px-4 py-3 text-slate-500">{getTripTypeLabel(trip.tripType)}</td>
                  <td className="px-4 py-3"><RequestStatusBadge status={trip.status} /></td>
                  <td className="px-4 py-3 text-right"><ChevronRight className="w-4 h-4 text-slate-400 ml-auto" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  )
}
