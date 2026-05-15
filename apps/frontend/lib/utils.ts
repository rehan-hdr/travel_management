import { RequestStatus, ExpenseStatus, TravelPurpose, TravelMode, TripType } from './types'

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  })
}

export function formatDateRange(start: string, end: string): string {
  const s = new Date(start)
  const e = new Date(end)
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }
  if (s.getFullYear() !== e.getFullYear()) {
    return `${s.toLocaleDateString('en-US', { ...opts, year: 'numeric' })} – ${e.toLocaleDateString('en-US', { ...opts, year: 'numeric' })}`
  }
  return `${s.toLocaleDateString('en-US', opts)} – ${e.toLocaleDateString('en-US', { ...opts, year: 'numeric' })}`
}

export function formatCurrency(amount: string | number, currency = 'PKR'): string {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency', currency, maximumFractionDigits: 0,
  }).format(Number(amount))
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName[0]}${lastName[0]}`.toUpperCase()
}

export function getStatusMeta(status: RequestStatus): { label: string; color: string } {
  const map: Record<RequestStatus, { label: string; color: string }> = {
    DRAFT:             { label: 'Draft',              color: 'bg-slate-100 text-slate-600' },
    PENDING_MANAGER:   { label: 'Awaiting Manager',   color: 'bg-amber-50 text-amber-700 border border-amber-200' },
    PENDING_HR:        { label: 'Awaiting HR',        color: 'bg-blue-50 text-blue-700 border border-blue-200' },
    PENDING_FINANCE:   { label: 'Awaiting Finance',   color: 'bg-purple-50 text-purple-700 border border-purple-200' },
    APPROVED:          { label: 'Approved',           color: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
    REJECTED:          { label: 'Rejected',           color: 'bg-red-50 text-red-700 border border-red-200' },
    CANCELLED:         { label: 'Cancelled',          color: 'bg-slate-100 text-slate-500' },
    CHANGES_REQUESTED: { label: 'Changes Needed',    color: 'bg-orange-50 text-orange-700 border border-orange-200' },
  }
  return map[status] ?? { label: status, color: 'bg-slate-100 text-slate-600' }
}

export function getExpenseStatusMeta(status: ExpenseStatus): { label: string; color: string } {
  const map: Record<ExpenseStatus, { label: string; color: string }> = {
    DRAFT:            { label: 'Draft',             color: 'bg-slate-100 text-slate-600' },
    SUBMITTED:        { label: 'Submitted',         color: 'bg-amber-50 text-amber-700 border border-amber-200' },
    MANAGER_APPROVED: { label: 'Manager Approved',  color: 'bg-blue-50 text-blue-700 border border-blue-200' },
    FINANCE_APPROVED: { label: 'Finance Approved',  color: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
    REIMBURSED:       { label: 'Reimbursed',        color: 'bg-green-100 text-green-800 border border-green-200' },
    REJECTED:         { label: 'Rejected',          color: 'bg-red-50 text-red-700 border border-red-200' },
  }
  return map[status] ?? { label: status, color: 'bg-slate-100 text-slate-600' }
}

export function getPurposeLabel(purpose: TravelPurpose): string {
  const map: Record<TravelPurpose, string> = {
    CLIENT_MEETING:    'Client Meeting',
    CONFERENCE:        'Conference',
    TRAINING:          'Training',
    DEPLOYMENT:        'Project Deployment',
    AUDIT:             'Audit',
    EMERGENCY_SUPPORT: 'Emergency Support',
    OTHER:             'Other',
  }
  return map[purpose] ?? purpose
}

export function getModeLabel(mode: TravelMode): string {
  return { FLIGHT: 'Flight', TRAIN: 'Train', CAR: 'Car' }[mode] ?? mode
}

export function getTripTypeLabel(type: TripType): string {
  return { ONE_WAY: 'One Way', ROUND_TRIP: 'Round Trip', MULTI_CITY: 'Multi-city' }[type] ?? type
}

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ')
}
