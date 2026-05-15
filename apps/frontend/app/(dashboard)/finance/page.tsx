'use client'

import { useEffect, useState } from 'react'
import { DollarSign, CheckSquare, Receipt, TrendingUp, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { StatCard } from '@/components/ui/StatCard'
import { Card, CardHeader } from '@/components/ui/Card'
import { RequestStatusBadge, ExpenseStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { PageLoader } from '@/components/ui/Spinner'
import { Header } from '@/components/layout/Header'
import { EmptyState } from '@/components/ui/Alert'
import api from '@/lib/api'
import { FinanceDashboard, ExpenseClaim } from '@/lib/types'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function FinanceDashboardPage() {
  const [data, setData] = useState<FinanceDashboard | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/finance').then(r => setData(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />

  const reimbursedCount = data?.expenseByStatus?.REIMBURSED?.count ?? 0

  const stats = [
    { label: 'Pending Budget Approvals', value: data?.pendingFinanceApprovals ?? 0,         icon: CheckSquare, iconColor: 'text-amber-600',   iconBg: 'bg-amber-50' },
    { label: 'Pending Reimbursements',   value: data?.expenseByStatus?.SUBMITTED?.count ?? 0, icon: Receipt,    iconColor: 'text-blue-600',    iconBg: 'bg-blue-50' },
    { label: 'Total Approved Budget',    value: formatCurrency(Number(data?.totalApprovedBudget ?? 0)), icon: DollarSign, iconColor: 'text-emerald-600', iconBg: 'bg-emerald-50' },
    { label: 'Total Approved Trips',     value: data?.totalApprovedTrips ?? 0,              icon: TrendingUp,  iconColor: 'text-indigo-600',  iconBg: 'bg-indigo-50' },
  ]

  return (
    <div className="p-6 space-y-6">
      <Header title="Dashboard" subtitle="Financial overview of corporate travel" />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Pending Budget Approvals"
            action={<Link href="/finance/approvals"><Button variant="ghost" size="sm" className="gap-1">View all <ArrowRight className="w-3 h-3" /></Button></Link>}
          />
          <div className="mt-2">
            {(!data?.pendingClaims || data.pendingClaims.length === 0) ? (
              <EmptyState icon={<CheckSquare className="w-5 h-5" />} title="No pending approvals" />
            ) : (
              <div className="divide-y divide-slate-100">
                {data.pendingClaims.slice(0, 4).map((a) => (
                  <div key={a.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{a.request?.destinations?.[0] ?? '—'}</p>
                      <p className="text-xs text-slate-500">{(a as any).employee?.firstName} {(a as any).employee?.lastName}</p>
                    </div>
                    <span className="text-sm font-semibold text-slate-800 shrink-0">
                      {formatCurrency(Number(a.totalAmount), a.currency)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Recent Expense Claims"
            action={<Link href="/finance/expenses"><Button variant="ghost" size="sm" className="gap-1">View all <ArrowRight className="w-3 h-3" /></Button></Link>}
          />
          <div className="mt-2">
            {(!data?.pendingClaims || data.pendingClaims.length === 0) ? (
              <EmptyState icon={<Receipt className="w-5 h-5" />} title="No expense claims" />
            ) : (
              <div className="divide-y divide-slate-100">
                {data.pendingClaims.slice(0, 4).map((claim) => (
                  <div key={claim.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{(claim as any).employee?.firstName} {(claim as any).employee?.lastName}</p>
                      <p className="text-xs text-slate-500">{formatDate(claim.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm font-semibold text-slate-800">{formatCurrency(Number(claim.totalAmount), claim.currency)}</span>
                      <ExpenseStatusBadge status={claim.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
