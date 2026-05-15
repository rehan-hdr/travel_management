'use client'

import { Modal } from './Modal'
import { RequestStatusBadge } from './Badge'
import { User, MapPin, Calendar, Plane, Briefcase, DollarSign } from 'lucide-react'
import { formatDate, formatDateRange, formatCurrency } from '@/lib/utils'

export interface TripDetail {
  id: string
  destinations?: string[]
  startDate?: string
  endDate?: string
  estimatedBudget?: number | string
  currency?: string
  status?: string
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
  employee?: {
    firstName?: string
    lastName?: string
    employeeId?: string
    email?: string
    department?: string
  }
}

interface Props {
  open: boolean
  onClose: () => void
  trip: TripDetail | null
  footer?: React.ReactNode
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-slate-400 shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-sm text-slate-800 mt-0.5">{value}</p>
      </div>
    </div>
  )
}

export function TripDetailModal({ open, onClose, trip, footer }: Props) {
  if (!trip) return null

  return (
    <Modal open={open} onClose={onClose} title="Request Details" size="lg" footer={footer}>
      <div className="space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
            <User className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <p className="font-semibold text-slate-900">
              {trip.employee?.firstName} {trip.employee?.lastName}
            </p>
            <p className="text-xs text-slate-400">
              {trip.employee?.employeeId}
              {trip.employee?.department ? ` \u2022 ${trip.employee.department}` : ''}
            </p>
          </div>
          {trip.status && (
            <div className="ml-auto">
              <RequestStatusBadge status={trip.status as any} />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Row icon={<MapPin className="w-4 h-4" />} label="Destination"
            value={trip.destinations?.join(', ') || '\u2014'} />
          <Row icon={<Calendar className="w-4 h-4" />} label="Travel Dates"
            value={trip.startDate ? formatDateRange(trip.startDate, trip.endDate!) : '\u2014'} />
          <Row icon={<Plane className="w-4 h-4" />} label="Travel Mode"
            value={trip.travelMode?.replace(/_/g, ' ') || '\u2014'} />
          <Row icon={<Briefcase className="w-4 h-4" />} label="Trip Type"
            value={trip.tripType?.replace(/_/g, ' ') || '\u2014'} />
          <Row icon={<Briefcase className="w-4 h-4" />} label="Purpose"
            value={trip.purpose?.replace(/_/g, ' ') || '\u2014'} />
          <Row icon={<DollarSign className="w-4 h-4" />} label="Est. Budget"
            value={trip.estimatedBudget !== undefined
              ? formatCurrency(Number(trip.estimatedBudget), trip.currency)
              : '\u2014'} />
        </div>

        {trip.purposeDetails && (
          <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-700">
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-1">Purpose Details</p>
            {trip.purposeDetails}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex justify-between bg-slate-50 rounded-lg px-3 py-2">
            <span className="text-slate-500">Accommodation</span>
            <span className="font-medium text-slate-800">
              {trip.accommodationReq ? (trip.hotelCategory?.replace(/_/g, ' ') || 'Yes') : 'No'}
            </span>
          </div>
          <div className="flex justify-between bg-slate-50 rounded-lg px-3 py-2">
            <span className="text-slate-500">Advance Required</span>
            <span className="font-medium text-slate-800">{trip.advanceRequired ? 'Yes' : 'No'}</span>
          </div>
          {trip.projectName && (
            <div className="flex justify-between bg-slate-50 rounded-lg px-3 py-2">
              <span className="text-slate-500">Project</span>
              <span className="font-medium text-slate-800">{trip.projectName}</span>
            </div>
          )}
          {trip.costCenter && (
            <div className="flex justify-between bg-slate-50 rounded-lg px-3 py-2">
              <span className="text-slate-500">Cost Center</span>
              <span className="font-medium text-slate-800">{trip.costCenter}</span>
            </div>
          )}
          {trip.passportExpiry && (
            <div className="flex justify-between bg-slate-50 rounded-lg px-3 py-2">
              <span className="text-slate-500">Passport Expiry</span>
              <span className="font-medium text-slate-800">{formatDate(trip.passportExpiry)}</span>
            </div>
          )}
          {trip.visaStatus && (
            <div className="flex justify-between bg-slate-50 rounded-lg px-3 py-2">
              <span className="text-slate-500">Visa Status</span>
              <span className="font-medium text-slate-800">{trip.visaStatus}</span>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
