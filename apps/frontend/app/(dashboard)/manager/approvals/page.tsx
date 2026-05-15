'use client'

import { useEffect, useState } from 'react'
import { Search, CheckCircle, XCircle, MessageSquare, Plane, Calendar, MapPin, User, Briefcase, DollarSign } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { RequestStatusBadge } from '@/components/ui/Badge'
import { TableSkeleton } from '@/components/ui/Spinner'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Input'
import { Alert, EmptyState } from '@/components/ui/Alert'
import { Header } from '@/components/layout/Header'
import api from '@/lib/api'
import { Approval } from '@/lib/types'
import { formatDate, formatDateRange, formatCurrency } from '@/lib/utils'

interface RequestDetail {
  id: string
  destinations: string[]
  startDate: string
  endDate: string
  estimatedBudget: number
  currency: string
  status: string
  travelType?: string
  tripType?: string
  travelMode?: string
  purpose?: string
  purposeDetails?: string
  accommodationReq?: boolean
  hotelCategory?: string
  advanceRequired?: boolean
  projectName?: string
  costCenter?: string
  passportExpiry?: string
  visaStatus?: string
  employee?: { firstName: string; lastName: string; employeeId: string; email?: string; department?: string }
}

interface PendingApproval extends Omit<Approval, 'request'> {
  request?: RequestDetail
}

type ActionType = 'APPROVE' | 'REJECT' | 'REQUEST_CHANGES'

export default function ManagerApprovalsPage() {
  const [approvals, setApprovals] = useState<PendingApproval[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<PendingApproval | null>(null)
  const [actModal, setActModal] = useState<{ id: string; action: ActionType } | null>(null)
  const [comments, setComments] = useState('')
  const [acting, setActing] = useState(false)

  const load = () => api.get('/approvals/pending').then(r => setApprovals(r.data))

  useEffect(() => { load().finally(() => setLoading(false)) }, [])

  const openAct = (id: string, action: ActionType) => {
    setSelected(null)
    setComments('')
    setActModal({ id, action })
  }

  const handleAct = async () => {
    if (!actModal) return
    setActing(true)
    try {
      await api.post(`/approvals/${actModal.id}/act`, { action: actModal.action, comments })
      setActModal(null)
      setComments('')
      await load()
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Action failed')
    } finally {
      setActing(false)
    }
  }

  const filtered = approvals.filter(a =>
    a.request?.destinations?.[0]?.toLowerCase().includes(search.toLowerCase()) ||
    a.request?.employee?.firstName?.toLowerCase().includes(search.toLowerCase())
  )

  const actionLabel = actModal?.action === 'APPROVE' ? 'Approve' : actModal?.action === 'REJECT' ? 'Reject' : 'Request Changes'

  const DetailRow = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) => (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-slate-400 shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-sm text-slate-800 mt-0.5">{value}</p>
      </div>
    </div>
  )

  const req = selected?.request

  return (
    <div className="p-6 space-y-5">
      <Header title="Approvals" subtitle="Review and act on pending travel requests" />

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search requests..."
          className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>

      <Card padding={false}>
        {loading ? (
          <TableSkeleton rows={5} />
        ) : filtered.length === 0 ? (
          <EmptyState icon={<CheckCircle className="w-5 h-5" />} title="No pending approvals" description="You're all caught up!" />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80">
                {['Employee', 'Destination', 'Dates', 'Budget', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-slate-500 px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(a => (
                <tr key={a.id} onClick={() => setSelected(a)}
                  className="hover:bg-slate-50 transition-colors cursor-pointer">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{a.request?.employee?.firstName} {a.request?.employee?.lastName}</p>
                    <p className="text-xs text-slate-400">{a.request?.employee?.employeeId}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{a.request?.destinations?.[0] ?? '—'}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">
                    {a.request?.startDate ? formatDateRange(a.request.startDate, a.request.endDate) : '—'}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-800">
                    {a.request ? formatCurrency(Number(a.request.estimatedBudget), a.request.currency) : '—'}
                  </td>
                  <td className="px-4 py-3"><RequestStatusBadge status={a.request?.status as any} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                      <button onClick={() => openAct(a.id, 'APPROVE')}
                        className="p-1.5 rounded-md bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors" title="Approve">
                        <CheckCircle className="w-4 h-4" />
                      </button>
                      <button onClick={() => openAct(a.id, 'REJECT')}
                        className="p-1.5 rounded-md bg-red-50 text-red-600 hover:bg-red-100 transition-colors" title="Reject">
                        <XCircle className="w-4 h-4" />
                      </button>
                      <button onClick={() => openAct(a.id, 'REQUEST_CHANGES')}
                        className="p-1.5 rounded-md bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors" title="Request Changes">
                        <MessageSquare className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {/* Detail modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="Request Details"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
            <Button variant="secondary" className="gap-1.5" onClick={() => openAct(selected!.id, 'REQUEST_CHANGES')}>
              <MessageSquare className="w-3.5 h-3.5" />Request Changes
            </Button>
            <Button variant="danger" className="gap-1.5" onClick={() => openAct(selected!.id, 'REJECT')}>
              <XCircle className="w-3.5 h-3.5" />Reject
            </Button>
            <Button className="gap-1.5" onClick={() => openAct(selected!.id, 'APPROVE')}>
              <CheckCircle className="w-3.5 h-3.5" />Approve
            </Button>
          </>
        }
      >
        {req && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                <User className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-900">{req.employee?.firstName} {req.employee?.lastName}</p>
                <p className="text-xs text-slate-400">{req.employee?.employeeId}{req.employee?.department ? ` • ${req.employee.department}` : ''}</p>
              </div>
              <div className="ml-auto"><RequestStatusBadge status={req.status as any} /></div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <DetailRow icon={<MapPin className="w-4 h-4" />} label="Destination" value={req.destinations?.join(', ') || '—'} />
              <DetailRow icon={<Calendar className="w-4 h-4" />} label="Travel Dates"
                value={req.startDate ? formatDateRange(req.startDate, req.endDate) : '—'} />
              <DetailRow icon={<Plane className="w-4 h-4" />} label="Travel Mode"
                value={req.travelMode?.replace(/_/g, ' ') || '—'} />
              <DetailRow icon={<Briefcase className="w-4 h-4" />} label="Trip Type"
                value={req.tripType?.replace(/_/g, ' ') || '—'} />
              <DetailRow icon={<Briefcase className="w-4 h-4" />} label="Purpose"
                value={req.purpose?.replace(/_/g, ' ') || '—'} />
              <DetailRow icon={<DollarSign className="w-4 h-4" />} label="Est. Budget"
                value={formatCurrency(Number(req.estimatedBudget), req.currency)} />
            </div>

            {req.purposeDetails && (
              <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-700">
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-1">Purpose Details</p>
                {req.purposeDetails}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex justify-between bg-slate-50 rounded-lg px-3 py-2">
                <span className="text-slate-500">Accommodation</span>
                <span className="font-medium text-slate-800">{req.accommodationReq ? (req.hotelCategory?.replace(/_/g, ' ') || 'Yes') : 'No'}</span>
              </div>
              <div className="flex justify-between bg-slate-50 rounded-lg px-3 py-2">
                <span className="text-slate-500">Advance Required</span>
                <span className="font-medium text-slate-800">{req.advanceRequired ? 'Yes' : 'No'}</span>
              </div>
              {req.projectName && (
                <div className="flex justify-between bg-slate-50 rounded-lg px-3 py-2">
                  <span className="text-slate-500">Project</span>
                  <span className="font-medium text-slate-800">{req.projectName}</span>
                </div>
              )}
              {req.costCenter && (
                <div className="flex justify-between bg-slate-50 rounded-lg px-3 py-2">
                  <span className="text-slate-500">Cost Center</span>
                  <span className="font-medium text-slate-800">{req.costCenter}</span>
                </div>
              )}
              {req.passportExpiry && (
                <div className="flex justify-between bg-slate-50 rounded-lg px-3 py-2">
                  <span className="text-slate-500">Passport Expiry</span>
                  <span className="font-medium text-slate-800">{formatDate(req.passportExpiry)}</span>
                </div>
              )}
              {req.visaStatus && (
                <div className="flex justify-between bg-slate-50 rounded-lg px-3 py-2">
                  <span className="text-slate-500">Visa Status</span>
                  <span className="font-medium text-slate-800">{req.visaStatus}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Act modal */}
      <Modal
        open={!!actModal}
        onClose={() => { setActModal(null); setComments('') }}
        title={actionLabel}
        footer={
          <>
            <Button variant="outline" onClick={() => { setActModal(null); setComments('') }}>Cancel</Button>
            <Button onClick={handleAct} loading={acting}
              variant={actModal?.action === 'APPROVE' ? 'primary' : actModal?.action === 'REJECT' ? 'danger' : 'secondary'}>
              {actionLabel}
            </Button>
          </>
        }
      >
        <Textarea id="comments" label="Comments (optional)" rows={3} placeholder="Add a note for the employee..." value={comments} onChange={e => setComments(e.target.value)} />
      </Modal>
    </div>
  )
}
