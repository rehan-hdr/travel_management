'use client'

import { useEffect, useState } from 'react'
import { CheckSquare, Clock, Users, DollarSign, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { StatCard } from '@/components/ui/StatCard'
import { Card, CardHeader } from '@/components/ui/Card'
import { RequestStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { PageLoader } from '@/components/ui/Spinner'
import { Header } from '@/components/layout/Header'
import { EmptyState } from '@/components/ui/Alert'
import api from '@/lib/api'
import { ManagerDashboard, Approval } from '@/lib/types'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function ManagerDashboardPage() {
  const [data, setData] = useState<ManagerDashboard | null>(null)
  const [loading, setLoading] = useState(true)
  const [acting, setActing] = useState<string | null>(null)

  const load = () => api.get('/dashboard/manager').then(r => setData(r.data))

  useEffect(() => { load().finally(() => setLoading(false)) }, [])

  const handleAct = async (approvalId: string, action: 'APPROVE' | 'REJECT') => {
    setActing(approvalId)
    try {
      await api.post(`/approvals/${approvalId}/act`, { action })
      await load()
    } finally {
      setActing(null)
    }
  }

  if (loading) return <PageLoader />

  const stats = [
    { label: 'Pending Approvals', value: data?.pendingApprovals?.length ?? 0,                          icon: CheckSquare, iconColor: 'text-amber-600',   iconBg: 'bg-amber-50' },
    { label: 'Team Active Trips', value: data?.teamStatusCounts?.APPROVED ?? 0,                        icon: Clock,       iconColor: 'text-emerald-600', iconBg: 'bg-emerald-50' },
    { label: 'Pending Manager',   value: data?.teamStatusCounts?.PENDING_MANAGER ?? 0,                 icon: Users,       iconColor: 'text-indigo-600',  iconBg: 'bg-indigo-50' },
    { label: 'Team Approved Budget', value: formatCurrency(Number(data?.totalTeamApprovedBudget ?? 0)), icon: DollarSign, iconColor: 'text-violet-600', iconBg: 'bg-violet-50' },
  ]

  return (
    <div className="p-6 space-y-6">
      <Header title="Dashboard" subtitle="Team travel overview and pending approvals" />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      <Card>
        <CardHeader
          title="Pending Approvals"
          action={<Link href="/manager/approvals"><Button variant="ghost" size="sm" className="gap-1">View all <ArrowRight className="w-3 h-3" /></Button></Link>}
        />
        {(!data?.pendingApprovals || data.pendingApprovals.length === 0) ? (
          <EmptyState icon={<CheckSquare className="w-5 h-5" />} title="No pending approvals" description="All requests have been reviewed." />
        ) : (
          <div className="mt-2 divide-y divide-slate-100">
            {data.pendingApprovals.slice(0, 5).map((approval) => (
              <div key={approval.id} className="py-3 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">
                    {approval.request?.destinations?.[0] ?? 'Unknown destination'}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {approval.request?.employee?.firstName} {approval.request?.employee?.lastName}{approval.createdAt ? ` • ${formatDate(approval.createdAt)}` : ''}
                  </p>
                </div>
                <RequestStatusBadge status={approval.request?.status as any} />
                <div className="flex gap-2 shrink-0">
                  <Button size="sm" loading={acting === approval.id} onClick={() => handleAct(approval.id, 'APPROVE')} className="h-7 text-xs">Approve</Button>
                  <Button size="sm" variant="danger" loading={acting === approval.id} onClick={() => handleAct(approval.id, 'REJECT')} className="h-7 text-xs">Reject</Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
