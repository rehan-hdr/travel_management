'use client'

import { useEffect, useState } from 'react'
import { FileText, Globe, Clock, CheckCircle, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { StatCard } from '@/components/ui/StatCard'
import { Card, CardHeader } from '@/components/ui/Card'
import { RequestStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { PageLoader } from '@/components/ui/Spinner'
import { Header } from '@/components/layout/Header'
import { EmptyState } from '@/components/ui/Alert'
import api from '@/lib/api'
import { HrDashboard, TravelRequest } from '@/lib/types'
import { formatDate } from '@/lib/utils'

export default function HrDashboardPage() {
  const [data, setData] = useState<HrDashboard | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/hr').then(r => setData(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />

  const totalRequests = Object.values(data?.statusCounts ?? {}).reduce((a, b) => a + b, 0)
  const intlCount = data?.byTravelType?.INTERNATIONAL ?? 0
  const approvedCount = data?.statusCounts?.APPROVED ?? 0

  const stats = [
    { label: 'Total Requests',    value: totalRequests,               icon: FileText,    iconColor: 'text-indigo-600',  iconBg: 'bg-indigo-50' },
    { label: 'Pending HR Review', value: data?.pendingHrCount ?? 0,   icon: Clock,       iconColor: 'text-amber-600',   iconBg: 'bg-amber-50' },
    { label: 'International',     value: intlCount,                   icon: Globe,       iconColor: 'text-blue-600',    iconBg: 'bg-blue-50' },
    { label: 'Approved',          value: approvedCount,               icon: CheckCircle, iconColor: 'text-emerald-600', iconBg: 'bg-emerald-50' },
  ]

  return (
    <div className="p-6 space-y-6">
      <Header title="Dashboard" subtitle="HR travel management overview" />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      <Card>
        <CardHeader
          title="Recent Requests"
          action={<Link href="/hr/requests"><Button variant="ghost" size="sm" className="gap-1">View all <ArrowRight className="w-3 h-3" /></Button></Link>}
        />
        <div className="mt-2">
          {(!data?.recentRequests || data.recentRequests.length === 0) ? (
            <EmptyState icon={<FileText className="w-5 h-5" />} title="No recent requests" />
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentRequests.map((req: TravelRequest) => (
                <div key={req.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">{req.destinations?.[0]}</p>
                    <p className="text-xs text-slate-500">{(req as any).employee?.firstName} {(req as any).employee?.lastName} • {formatDate(req.createdAt)}</p>
                  </div>
                  <RequestStatusBadge status={req.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
