'use client'

import { useEffect, useState } from 'react'
import { Search, Receipt, CheckCircle, User, MapPin, Calendar } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { ExpenseStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { TableSkeleton } from '@/components/ui/Spinner'
import { Alert, EmptyState } from '@/components/ui/Alert'
import { Header } from '@/components/layout/Header'
import api from '@/lib/api'
import { ExpenseClaim, ExpenseStatus } from '@/lib/types'
import { formatDate, formatCurrency, formatDateRange } from '@/lib/utils'

export default function FinanceExpensesPage() {
  const [claims, setClaims] = useState<ExpenseClaim[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [acting, setActing] = useState<string | null>(null)
  const [selected, setSelected] = useState<ExpenseClaim | null>(null)

  const load = () => api.get('/expenses').then(r => setClaims(r.data))

  useEffect(() => { load().finally(() => setLoading(false)) }, [])

  const handleApprove = async (id: string) => {
    setActing(id)
    try {
      await api.patch(`/expenses/${id}/approve`)
      await load()
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Failed to approve')
    } finally {
      setActing(null)
    }
  }

  const handleReimburse = async (id: string) => {
    setActing(id)
    try {
      await api.patch(`/expenses/${id}/reimburse`)
      await load()
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Failed to mark as reimbursed')
    } finally {
      setActing(null)
    }
  }

  const filtered = claims.filter(c =>
    ((c as any).request?.destinations?.[0] ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (c as any).employee?.firstName?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 space-y-5">
      <Header title="Expense Claims" subtitle="Review and reimburse employee expense claims" />

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search claims…"
          className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>

      <Card padding={false}>
        {loading ? (
          <TableSkeleton rows={5} />
        ) : filtered.length === 0 ? (
          <EmptyState icon={<Receipt className="w-5 h-5" />} title="No expense claims" description="No claims have been submitted yet." />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80">
                {['Title', 'Employee', 'Amount', 'Submitted', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-slate-500 px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(c => (
                <tr key={c.id} onClick={() => setSelected(c)} className="hover:bg-slate-50 transition-colors cursor-pointer">
                  <td className="px-4 py-3 font-medium text-slate-800">{(c as any).request?.destinations?.[0] ?? '—'}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {(c as any).employee?.firstName} {(c as any).employee?.lastName}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-800">{formatCurrency(Number(c.totalAmount), c.currency)}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{formatDate(c.createdAt)}</td>
                  <td className="px-4 py-3"><ExpenseStatusBadge status={c.status} /></td>
                  <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                    {c.status === ExpenseStatus.SUBMITTED && (
                      <Button size="sm" className="h-7 text-xs gap-1" loading={acting === c.id} onClick={() => handleApprove(c.id)}>
                        <CheckCircle className="w-3.5 h-3.5" />Approve
                      </Button>
                    )}
                    {c.status === ExpenseStatus.FINANCE_APPROVED && (
                      <Button size="sm" variant="secondary" className="h-7 text-xs" loading={acting === c.id} onClick={() => handleReimburse(c.id)}>
                        Reimburse
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="Expense Claim Details"
        size="lg"
        footer={<Button variant="outline" onClick={() => setSelected(null)}>Close</Button>}
      >
        {selected && (
          <div className="space-y-5">
            {/* Employee + trip summary */}
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                <User className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-900">
                  {(selected as any).employee?.firstName} {(selected as any).employee?.lastName}
                </p>
                <p className="text-xs text-slate-400">{(selected as any).employee?.email}</p>
              </div>
              <div className="ml-auto flex items-center gap-3">
                <p className="text-lg font-bold text-slate-900">
                  {formatCurrency(Number(selected.totalAmount), selected.currency)}
                </p>
                <ExpenseStatusBadge status={selected.status} />
              </div>
            </div>

            {/* Trip info */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 bg-slate-50 rounded-lg px-3 py-2">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Destination</p>
                  <p className="font-medium text-slate-800">{(selected as any).request?.destinations?.[0] ?? '—'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 rounded-lg px-3 py-2">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Travel Dates</p>
                  <p className="font-medium text-slate-800">
                    {(selected as any).request?.startDate
                      ? formatDateRange((selected as any).request.startDate, (selected as any).request.endDate)
                      : '—'}
                  </p>
                </div>
              </div>
            </div>

            {/* Expense items */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                Expense Items ({selected.items?.length ?? 0})
              </p>
              {!selected.items || selected.items.length === 0 ? (
                <p className="text-sm text-slate-400 italic py-2">No items recorded.</p>
              ) : (
                <div className="rounded-lg border border-slate-200 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        {['Category', 'Description', 'Date', 'Amount'].map(h => (
                          <th key={h} className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selected.items.map(item => (
                        <tr key={item.id} className="bg-white">
                          <td className="px-3 py-2.5 text-slate-600 capitalize">{item.category.replace(/_/g, ' ')}</td>
                          <td className="px-3 py-2.5 text-slate-700">{item.description}</td>
                          <td className="px-3 py-2.5 text-slate-500">{formatDate(item.incurredAt)}</td>
                          <td className="px-3 py-2.5 font-semibold text-slate-800">
                            {formatCurrency(Number(item.amount), item.currency ?? selected.currency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-slate-50 border-t border-slate-200">
                      <tr>
                        <td colSpan={3} className="px-3 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Total</td>
                        <td className="px-3 py-2.5 font-bold text-slate-900">
                          {formatCurrency(Number(selected.totalAmount), selected.currency)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
