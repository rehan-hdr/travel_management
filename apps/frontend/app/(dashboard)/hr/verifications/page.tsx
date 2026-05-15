'use client'

import { useEffect, useState } from 'react'
import { Search, ShieldCheck } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { RequestStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { PageLoader, TableSkeleton } from '@/components/ui/Spinner'
import { Header } from '@/components/layout/Header'
import { Alert, EmptyState } from '@/components/ui/Alert'
import api from '@/lib/api'
import { Approval } from '@/lib/types'
import { formatDate } from '@/lib/utils'
import { TripDetailModal, TripDetail } from '@/components/ui/TripDetailModal'

export default function HrVerificationsPage() {
  const [approvals, setApprovals] = useState<Approval[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [acting, setActing] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<{ approval: Approval; trip: TripDetail } | null>(null)

  const load = () => api.get('/approvals/pending').then(r => setApprovals(r.data))

  useEffect(() => { load().finally(() => setLoading(false)) }, [])

  const handleAct = async (id: string, action: 'APPROVE' | 'REJECT') => {
    setActing(id)
    try {
      await api.post(`/approvals/${id}/act`, { action })
      await load()
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Action failed')
    } finally {
      setActing(null)
    }
  }

  const filtered = approvals.filter(a =>
    (a as any).request?.destinations?.[0]?.toLowerCase().includes(search.toLowerCase()) ||
    (a as any).request?.employee?.firstName?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 space-y-5">
      <Header title="Verifications" subtitle="HR-level approvals for international and escalated requests" />

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…"
          className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>

      <Card padding={false}>
        {loading ? (
          <TableSkeleton rows={4} />
        ) : filtered.length === 0 ? (
          <EmptyState icon={<ShieldCheck className="w-5 h-5" />} title="No pending verifications" description="All requests are up to date." />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80">
                {['Employee', 'Destination', 'Level', 'Date', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-slate-500 px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(a => (
                <tr key={a.id} onClick={() => setSelected({ approval: a, trip: (a as any).request })} className="hover:bg-slate-50 transition-colors cursor-pointer">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{(a as any).request?.employee?.firstName} {(a as any).request?.employee?.lastName}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{(a as any).request?.destinations?.[0] ?? '\u2014'}</td>
                  <td className="px-4 py-3 text-slate-500">{a.level}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{formatDate(a.createdAt)}</td>
                  <td className="px-4 py-3"><RequestStatusBadge status={(a as any).request?.status} /></td>
                  <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                    <div className="flex gap-2">
                      <Button size="sm" className="h-7 text-xs" loading={acting === a.id} onClick={() => handleAct(a.id, 'APPROVE')}>Approve</Button>
                      <Button size="sm" variant="danger" className="h-7 text-xs" loading={acting === a.id} onClick={() => handleAct(a.id, 'REJECT')}>Reject</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      <TripDetailModal
        open={!!selected}
        onClose={() => setSelected(null)}
        trip={selected?.trip ?? null}
        footer={
          selected && (
            <>
              <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
              <Button variant="danger" loading={acting === selected.approval.id}
                onClick={() => { handleAct(selected.approval.id, 'REJECT'); setSelected(null) }}>Reject</Button>
              <Button loading={acting === selected.approval.id}
                onClick={() => { handleAct(selected.approval.id, 'APPROVE'); setSelected(null) }}>Approve</Button>
            </>
          )
        }
      />
    </div>
  )
}
