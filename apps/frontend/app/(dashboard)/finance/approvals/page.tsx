'use client'

import { useEffect, useState } from 'react'
import { CheckCircle, XCircle, MessageSquare, Search } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { RequestStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { PageLoader, TableSkeleton } from '@/components/ui/Spinner'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Input'
import { Alert, EmptyState } from '@/components/ui/Alert'
import { Header } from '@/components/layout/Header'
import api from '@/lib/api'
import { Approval } from '@/lib/types'
import { formatDate, formatCurrency } from '@/lib/utils'
import { TripDetailModal, TripDetail } from '@/components/ui/TripDetailModal'

export default function FinanceApprovalsPage() {
  const [approvals, setApprovals] = useState<Approval[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<{ id: string; action: 'APPROVE' | 'REJECT' } | null>(null)
  const [comments, setComments] = useState('')
  const [acting, setActing] = useState(false)
  const [selected, setSelected] = useState<{ approvalId: string; trip: TripDetail } | null>(null)

  const load = () => api.get('/approvals/pending').then(r => setApprovals(r.data))

  useEffect(() => { load().finally(() => setLoading(false)) }, [])

  const handleAct = async () => {
    if (!modal) return
    setActing(true)
    try {
      await api.post(`/approvals/${modal.id}/act`, { action: modal.action, comments })
      setModal(null)
      setComments('')
      await load()
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Action failed')
    } finally {
      setActing(false)
    }
  }

  const filtered = approvals.filter(a =>
    (a as any).request?.destinations?.[0]?.toLowerCase().includes(search.toLowerCase()) ||
    (a as any).request?.employee?.firstName?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 space-y-5">
      <Header title="Budget Approvals" subtitle="Approve or reject travel budget requests" />

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…"
          className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>

      <Card padding={false}>
        {loading ? (
          <TableSkeleton rows={5} />
        ) : filtered.length === 0 ? (
          <EmptyState icon={<CheckCircle className="w-5 h-5" />} title="No pending budget approvals" description="All financial requests are resolved." />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80">
                {['Employee', 'Destination', 'Budget', 'Date', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-slate-500 px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(a => {
                const req = (a as any).request
                return (
                  <tr key={a.id} onClick={() => setSelected({ approvalId: a.id, trip: req })} className="hover:bg-slate-50 transition-colors cursor-pointer">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800">{req?.employee?.firstName} {req?.employee?.lastName}</p>
                      <p className="text-xs text-slate-400">{req?.employee?.department}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{req?.destinations?.[0] ?? '—'}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800">
                      {req ? formatCurrency(Number(req.estimatedBudget), req.currency) : '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{formatDate(a.createdAt)}</td>
                    <td className="px-4 py-3"><RequestStatusBadge status={req?.status} /></td>
                    <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => { setModal({ id: a.id, action: 'APPROVE' }); setComments('') }}
                          className="p-1.5 rounded-md bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors" title="Approve">
                          <CheckCircle className="w-4 h-4" />
                        </button>
                        <button onClick={() => { setModal({ id: a.id, action: 'REJECT' }); setComments('') }}
                          className="p-1.5 rounded-md bg-red-50 text-red-600 hover:bg-red-100 transition-colors" title="Reject">
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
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
              <Button variant="danger" onClick={() => { setModal({ id: selected.approvalId, action: 'REJECT' }); setSelected(null) }}>Reject</Button>
              <Button onClick={() => { setModal({ id: selected.approvalId, action: 'APPROVE' }); setSelected(null) }}>Approve</Button>
            </>
          )
        }
      />

      <Modal
        open={!!modal}
        onClose={() => { setModal(null); setComments('') }}
        title={modal?.action === 'APPROVE' ? 'Approve Budget' : 'Reject Request'}
        footer={
          <>
            <Button variant="outline" onClick={() => { setModal(null); setComments('') }}>Cancel</Button>
            <Button onClick={handleAct} loading={acting} variant={modal?.action === 'APPROVE' ? 'primary' : 'danger'}>
              {modal?.action === 'APPROVE' ? 'Approve' : 'Reject'}
            </Button>
          </>
        }
      >
        <Textarea id="fin-comments" label="Comments (optional)" rows={3} placeholder="Add financial notes…" value={comments} onChange={e => setComments(e.target.value)} />
      </Modal>
    </div>
  )
}
