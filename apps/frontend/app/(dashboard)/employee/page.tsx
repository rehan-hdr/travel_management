'use client'

import { useEffect, useState } from 'react'
import { Map, Clock, CheckCircle, DollarSign, Plus, ArrowRight, Plane } from 'lucide-react'
import Link from 'next/link'
import { StatCard } from '@/components/ui/StatCard'
import { Card, CardHeader } from '@/components/ui/Card'
import { RequestStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { PageLoader } from '@/components/ui/Spinner'
import { Header } from '@/components/layout/Header'
import { EmptyState } from '@/components/ui/Alert'
import api from '@/lib/api'
import { EmployeeDashboard, TravelRequest, ExpenseClaim } from '@/lib/types'
import { formatDate, formatCurrency, formatDateRange } from '@/lib/utils'

export default function EmployeeDashboardPage() {
  const [data, setData] = useState<EmployeeDashboard | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/employee')
      .then(r => setData(r.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />

  const stats = [
    { label: 'Total Trips',      value: data?.totalRequests ?? 0,                                               icon: Map,          iconColor: 'text-indigo-600',  iconBg: 'bg-indigo-50' },
    { label: 'Pending Approval', value: (data?.requestCounts?.PENDING_MANAGER ?? 0) + (data?.requestCounts?.PENDING_HR ?? 0) + (data?.requestCounts?.PENDING_FINANCE ?? 0), icon: Clock, iconColor: 'text-amber-600', iconBg: 'bg-amber-50' },
    { label: 'Approved Trips',   value: data?.requestCounts?.APPROVED ?? 0,                                      icon: CheckCircle,  iconColor: 'text-emerald-600', iconBg: 'bg-emerald-50' },
    { label: 'Expense Claims',   value: data?.recentExpenses?.length ?? 0,                                       icon: DollarSign,  iconColor: 'text-violet-600',  iconBg: 'bg-violet-50' },
  ]

  return (
    <div className="p-6 space-y-6">
      <Header title="Dashboard" subtitle="Welcome back — here's your travel overview" />

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(s => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Upcoming trips */}
        <Card>
          <CardHeader
            title="Upcoming Trips"
            action={
              <Link href="/employee/trips">
                <Button variant="ghost" size="sm" className="gap-1">View all <ArrowRight className="w-3 h-3" /></Button>
              </Link>
            }
          />
          <div className="mt-1">
            {(!data?.upcomingTrips || data.upcomingTrips.length === 0) ? (
              <EmptyState icon={<Plane className="w-5 h-5" />} title="No upcoming trips" description="Submit a travel request to get started." action={<Link href="/employee/trips/new"><Button size="sm" className="gap-2"><Plus className="w-4 h-4" />New Request</Button></Link>} />
            ) : (
              <ul className="divide-y divide-slate-100">
                {data.upcomingTrips.map((trip: TravelRequest) => (
                  <li key={trip.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{trip.destinations?.[0]}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{formatDateRange(trip.startDate, trip.endDate)}</p>
                    </div>
                    <RequestStatusBadge status={trip.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>

        {/* Recent expenses */}
        <Card>
          <CardHeader
            title="Recent Expense Claims"
            action={
              <Link href="/employee/expenses">
                <Button variant="ghost" size="sm" className="gap-1">View all <ArrowRight className="w-3 h-3" /></Button>
              </Link>
            }
          />
          <div className="mt-1">
            {(!data?.recentExpenses || data.recentExpenses.length === 0) ? (
              <EmptyState icon={<DollarSign className="w-5 h-5" />} title="No expense claims yet" />
            ) : (
              <ul className="divide-y divide-slate-100">
                {data.recentExpenses.map((claim: ExpenseClaim) => (
                  <li key={claim.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{claim.currency} claim</p>
                      <p className="text-xs text-slate-500 mt-0.5">{formatDate(claim.createdAt)}</p>
                    </div>
                    <span className="text-sm font-semibold text-slate-800 shrink-0">
                      {formatCurrency(claim.totalAmount, claim.currency)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
