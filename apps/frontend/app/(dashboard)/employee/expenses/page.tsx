'use client'

import { useEffect, useState } from 'react'
import { Plus, Receipt, MapPin, Calendar, ChevronDown, ChevronUp, Send } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ExpenseStatusBadge } from '@/components/ui/Badge'
import { PageLoader } from '@/components/ui/Spinner'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Alert, EmptyState } from '@/components/ui/Alert'
import { Header } from '@/components/layout/Header'
import api from '@/lib/api'
import { ExpenseClaim, TravelRequest, RequestStatus, ExpenseCategory, ExpenseStatus } from '@/lib/types'
import { formatDate, formatCurrency, formatDateRange } from '@/lib/utils'

const categoryOpts = [
  { value: ExpenseCategory.TRAVEL_TICKETS,  label: 'Travel Tickets' },
  { value: ExpenseCategory.ACCOMMODATION,   label: 'Accommodation' },
  { value: ExpenseCategory.MEALS,           label: 'Meals' },
  { value: ExpenseCategory.LOCAL_TRANSPORT, label: 'Local Transport' },
  { value: ExpenseCategory.MISCELLANEOUS,   label: 'Miscellaneous' },
]

export default function EmployeeExpensesPage() {
  const [claims, setClaims]               = useState<ExpenseClaim[]>([])
  const [approvedTrips, setApprovedTrips] = useState<TravelRequest[]>([])
  const [loading, setLoading]             = useState(true)
  const [error, setError]                 = useState('')
  const [expanded, setExpanded]           = useState<Set<string>>(new Set())

  // Create-claim modal
  const [createModal, setCreateModal] = useState<{ tripId: string; destination: string } | null>(null)
  const [currency, setCurrency]       = useState('PKR')
  const [creating, setCreating]       = useState(false)

  // Add-item modal
  const [itemModal, setItemModal]     = useState<string | null>(null)
  const [itemForm, setItemForm]       = useState({ category: ExpenseCategory.TRAVEL_TICKETS, description: '', amount: '', incurredAt: '' })
  const [addingItem, setAddingItem]   = useState(false)

  // Submit claim
  const [submitting, setSubmitting]   = useState<string | null>(null)

  const load = async () => {
    const [claimsRes, tripsRes] = await Promise.all([
      api.get('/expenses').catch(() => ({ data: [] })),
      api.get('/travel-requests').catch(() => ({ data: [] })),
    ])
    setClaims(claimsRes.data)
    const trips: TravelRequest[] = tripsRes.data
    setApprovedTrips(trips.filter(t => t.status === RequestStatus.APPROVED))
  }

  useEffect(() => { load().finally(() => setLoading(false)) }, [])

  const handleCreate = async () => {
    if (!createModal) return
    setCreating(true)
    try {
      await api.post('/expenses', { requestId: createModal.tripId, currency })
      setCreateModal(null)
      setCurrency('PKR')
      await load()
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Failed to create claim')
    } finally {
      setCreating(false)
    }
  }

  const openItemModal = (claimId: string) => {
    setItemForm({ category: ExpenseCategory.TRAVEL_TICKETS, description: '', amount: '', incurredAt: '' })
    setItemModal(claimId)
  }

  const handleAddItem = async () => {
    if (!itemModal || !itemForm.description.trim() || !itemForm.amount || !itemForm.incurredAt) return
    setAddingItem(true)
    try {
      const fd = new FormData()
      fd.append('category', itemForm.category)
      fd.append('description', itemForm.description)
      fd.append('amount', String(Number(itemForm.amount)))
      fd.append('incurredAt', itemForm.incurredAt)
      await api.post(`/expenses/${itemModal}/items`, fd)
      setItemModal(null)
      setExpanded(prev => new Set(prev).add(itemModal!))
      await load()
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Failed to add item')
    } finally {
      setAddingItem(false)
    }
  }

  const handleSubmitClaim = async (claimId: string) => {
    setSubmitting(claimId)
    try {
      await api.post(`/expenses/${claimId}/submit`)
      await load()
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Failed to submit claim')
    } finally {
      setSubmitting(null)
    }
  }

  const toggleExpand = (id: string) => {
    setExpanded(prev => {
      const s = new Set(prev)
      s.has(id) ? s.delete(id) : s.add(id)
      return s
    })
  }

  if (loading) return <PageLoader />

  const claimedTripIds = new Set(claims.map(c => c.requestId))
  const unclaimedTrips = approvedTrips.filter(t => !claimedTripIds.has(t.id))

  return (
    <div className="p-6 space-y-5">
      <Header title="Expense Claims" subtitle="Submit and track your business travel expenses" />

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {unclaimedTrips.length > 0 && (
        <Card>
          <CardHeader title="Start a New Claim" subtitle="Select an approved trip to create an expense claim" />
          <div className="mt-3 divide-y divide-slate-100">
            {unclaimedTrips.map(trip => (
              <div key={trip.id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="p-2 rounded-lg bg-emerald-50 shrink-0">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{trip.destinations?.[0]}</p>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDateRange(trip.startDate, trip.endDate)}
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5 shrink-0"
                  onClick={() => setCreateModal({ tripId: trip.id, destination: trip.destinations?.[0] ?? 'Trip' })}
                >
                  <Plus className="w-3.5 h-3.5" />Start Claim
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <CardHeader title="My Expense Claims" />
        {claims.length === 0 ? (
          <EmptyState
            icon={<Receipt className="w-5 h-5" />}
            title="No expense claims yet"
            description="Once your trips are approved, you can create expense claims here."
          />
        ) : (
          <div className="mt-2 divide-y divide-slate-100">
            {claims.map(c => (
              <div key={c.id}>
                <div className="py-3 flex items-center gap-3">
                  <button
                    className="flex items-center gap-2 min-w-0 text-left flex-1"
                    onClick={() => toggleExpand(c.id)}
                  >
                    {expanded.has(c.id)
                      ? <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                      : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">
                        {(c as any).request?.destinations?.[0] ?? 'Expense Claim'}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {c.items?.length ?? 0} item{(c.items?.length ?? 0) !== 1 ? 's' : ''} &bull; {formatDate(c.createdAt)}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-semibold text-slate-800">
                      {formatCurrency(Number(c.totalAmount), c.currency)}
                    </span>
                    <ExpenseStatusBadge status={c.status} />
                    {c.status === ExpenseStatus.DRAFT && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1"
                          onClick={() => openItemModal(c.id)}
                        >
                          <Plus className="w-3 h-3" />Add Item
                        </Button>
                        {(c.items?.length ?? 0) > 0 && (
                          <Button
                            size="sm"
                            className="h-7 text-xs gap-1"
                            loading={submitting === c.id}
                            onClick={() => handleSubmitClaim(c.id)}
                          >
                            <Send className="w-3 h-3" />Submit
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {expanded.has(c.id) && (
                  <div className="pb-3 pl-6 pr-2">
                    {(!c.items || c.items.length === 0) ? (
                      <p className="text-xs text-slate-400 italic py-1">
                        No items yet. Click &ldquo;Add Item&rdquo; to record your expenses.
                      </p>
                    ) : (
                      <div className="rounded-lg border border-slate-100 overflow-hidden">
                        <table className="w-full text-xs">
                          <thead className="bg-slate-50">
                            <tr>
                              {['Category', 'Description', 'Date', 'Amount'].map(h => (
                                <th key={h} className="text-left px-3 py-2 font-semibold text-slate-400">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50 bg-white">
                            {c.items.map(item => (
                              <tr key={item.id}>
                                <td className="px-3 py-2 text-slate-600">{item.category.replace(/_/g, ' ')}</td>
                                <td className="px-3 py-2 text-slate-700">{item.description}</td>
                                <td className="px-3 py-2 text-slate-500">{formatDate(item.incurredAt)}</td>
                                <td className="px-3 py-2 text-slate-800 font-semibold">
                                  {formatCurrency(Number(item.amount), item.currency ?? c.currency)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal
        open={!!createModal}
        onClose={() => { setCreateModal(null); setCurrency('PKR') }}
        title={`New Claim - ${createModal?.destination ?? ''}`}
        footer={
          <>
            <Button variant="outline" onClick={() => { setCreateModal(null); setCurrency('PKR') }}>Cancel</Button>
            <Button onClick={handleCreate} loading={creating}>Create Claim</Button>
          </>
        }
      >
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Currency</label>
          <select
            value={currency}
            onChange={e => setCurrency(e.target.value)}
            className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {['PKR', 'USD', 'EUR', 'GBP', 'AED'].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <p className="mt-2 text-xs text-slate-400">After creating, add expense items then submit for reimbursement.</p>
        </div>
      </Modal>

      <Modal
        open={!!itemModal}
        onClose={() => setItemModal(null)}
        title="Add Expense Item"
        footer={
          <>
            <Button variant="outline" onClick={() => setItemModal(null)}>Cancel</Button>
            <Button
              onClick={handleAddItem}
              loading={addingItem}
              disabled={!itemForm.description.trim() || !itemForm.amount || !itemForm.incurredAt}
            >
              Add Item
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
            <select
              value={itemForm.category}
              onChange={e => setItemForm(f => ({ ...f, category: e.target.value as ExpenseCategory }))}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {categoryOpts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <Input
            id="item-desc"
            label="Description"
            placeholder="e.g. Flight to New York"
            value={itemForm.description}
            onChange={e => setItemForm(f => ({ ...f, description: e.target.value }))}
          />
          <Input
            id="item-amount"
            label="Amount"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={itemForm.amount}
            onChange={e => setItemForm(f => ({ ...f, amount: e.target.value }))}
          />
          <Input
            id="item-date"
            label="Date Incurred"
            type="date"
            value={itemForm.incurredAt}
            onChange={e => setItemForm(f => ({ ...f, incurredAt: e.target.value }))}
          />
        </div>
      </Modal>
    </div>
  )
}