'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, MapPin, FileText, CheckCircle, XCircle, Clock, Upload, Trash2 } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { RequestStatusBadge } from '@/components/ui/Badge'
import { PageLoader } from '@/components/ui/Spinner'
import { Alert } from '@/components/ui/Alert'
import { Header } from '@/components/layout/Header'
import api from '@/lib/api'
import { TravelRequest, Approval, TravelDocument, ApprovalAction } from '@/lib/types'
import { formatDate, formatDateRange, formatCurrency, getModeLabel, getTripTypeLabel } from '@/lib/utils'

export default function TripDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [trip, setTrip] = useState<TravelRequest | null>(null)
  const [approvals, setApprovals] = useState<Approval[]>([])
  const [documents, setDocuments] = useState<TravelDocument[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState(false)
  const [uploading, setUploading] = useState(false)

  const load = async () => {
    const [tripRes, appRes, docRes] = await Promise.all([
      api.get(`/travel-requests/${id}`),
      api.get(`/approvals/request/${id}`).catch(() => ({ data: [] })),
      api.get(`/documents/request/${id}`).catch(() => ({ data: [] })),
    ])
    setTrip(tripRes.data)
    setApprovals(appRes.data)
    setDocuments(docRes.data)
  }

  useEffect(() => {
    load().finally(() => setLoading(false))
  }, [id])

  const handleCancel = async () => {
    setCancelling(true)
    try {
      await api.patch(`/travel-requests/${id}/cancel`)
      await load()
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Failed to cancel')
    } finally {
      setCancelling(false)
    }
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const form = new FormData()
    form.append('file', file)
    form.append('documentType', 'OTHER')
    try {
      await api.post(`/documents/request/${id}`, form)
      await load()
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleDeleteDoc = async (docId: string) => {
    try {
      await api.delete(`/documents/${docId}`)
      await load()
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Delete failed')
    }
  }

  if (loading) return <PageLoader />
  if (!trip) return null

  const canCancel = ['DRAFT', 'PENDING_MANAGER'].includes(trip.status)
  const changesRequested = trip.status === 'CHANGES_REQUESTED'

  const approvalIcon = (action: ApprovalAction | null | undefined) => {
    if (action === ApprovalAction.APPROVE) return <CheckCircle className="w-4 h-4 text-emerald-500" />
    if (action === ApprovalAction.REJECT)  return <XCircle className="w-4 h-4 text-red-500" />
    return <Clock className="w-4 h-4 text-amber-500" />
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-5">
      <Header title="Trip Details" />

      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="text-slate-500 hover:text-slate-700 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400" /> {trip.destinations?.[0] ?? '—'}
          </h2>
          <p className="text-sm text-slate-500">{formatDateRange(trip.startDate, trip.endDate)}</p>
        </div>
        <RequestStatusBadge status={trip.status} />
        {changesRequested && (
          <Button size="sm" className="gap-1.5" onClick={() => router.push(`/employee/trips/${id}/edit`)}>
            Edit &amp; Resubmit
          </Button>
        )}
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {changesRequested && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-sm font-semibold text-amber-800">Changes Requested</p>
          {trip.changesRequested && (
            <p className="text-sm text-amber-700 mt-1">{trip.changesRequested}</p>
          )}
          <p className="text-xs text-amber-600 mt-2">Please update your request and resubmit.</p>
        </div>
      )}

      {/* Details grid */}
      <Card>
        <CardHeader title="Trip Information" />
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
          {[
            { label: 'Destination', value: trip.destinations?.[0] },
            { label: 'Trip Type',   value: getTripTypeLabel(trip.tripType) },
            { label: 'Mode',        value: getModeLabel(trip.travelMode) },
            { label: 'Departure',   value: formatDate(trip.startDate) },
            { label: 'Return',      value: formatDate(trip.endDate) },
            { label: 'Budget',      value: formatCurrency(Number(trip.estimatedBudget)) },
            { label: 'Submitted',   value: formatDate(trip.createdAt) },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-xs text-slate-400 font-medium">{label}</p>
              <p className="text-sm text-slate-800 font-medium mt-0.5">{value ?? '—'}</p>
            </div>
          ))}
        </div>
        {trip.purposeDetails && (
          <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-100">
            <p className="text-xs text-slate-400 font-medium mb-1">Purpose Details</p>
            <p className="text-sm text-slate-700">{trip.purposeDetails}</p>
          </div>
        )}
      </Card>

      {/* Approval timeline */}
      {approvals.length > 0 && (
        <Card>
          <CardHeader title="Approval Timeline" />
          <ul className="mt-3 space-y-3">
            {approvals.map(a => (
              <li key={a.id} className="flex items-start gap-3">
                <div className="shrink-0 mt-0.5">{approvalIcon(a.action)}</div>
                <div>
                  <p className="text-sm font-medium text-slate-800">{a.level} Review</p>
                  {a.comments && <p className="text-xs text-slate-500 mt-0.5">"{a.comments}"</p>}
                  {a.actedAt && <p className="text-xs text-slate-400 mt-0.5">{formatDate(a.actedAt)}</p>}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Documents */}
      <Card>
        <CardHeader
          title="Documents"
          action={
            <label className="cursor-pointer">
              <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={handleUpload} />
              <Button size="sm" variant="outline" loading={uploading} className="gap-2">
                <Upload className="w-3.5 h-3.5" />Upload
              </Button>
            </label>
          }
        />
        <div className="mt-2">
          {documents.length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">No documents uploaded yet</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {documents.map(doc => (
                <li key={doc.id} className="flex items-center justify-between py-2.5 gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="text-sm text-slate-700 truncate">{doc.fileName}</span>
                  </div>
                  <button onClick={() => handleDeleteDoc(doc.id)} className="text-slate-400 hover:text-red-500 transition-colors shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>

      {/* Actions */}
      {canCancel && (
        <div className="flex justify-end">
          <Button variant="danger" onClick={handleCancel} loading={cancelling}>Cancel Request</Button>
        </div>
      )}
    </div>
  )
}
