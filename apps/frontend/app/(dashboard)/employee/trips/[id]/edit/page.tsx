'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Send } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/Card'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Alert } from '@/components/ui/Alert'
import { PageLoader } from '@/components/ui/Spinner'
import { Header } from '@/components/layout/Header'
import api from '@/lib/api'
import { TravelType, TripType, TravelMode, TravelPurpose, HotelCategory, RequestStatus } from '@/lib/types'

const schema = z.object({
  travelType:       z.nativeEnum(TravelType),
  tripType:         z.nativeEnum(TripType),
  destination:      z.string().min(2, 'Enter a destination'),
  startDate:        z.string().min(1, 'Required'),
  endDate:          z.string().min(1, 'Required'),
  travelMode:       z.nativeEnum(TravelMode),
  purpose:          z.nativeEnum(TravelPurpose),
  purposeDetails:   z.string().optional(),
  estimatedBudget:  z.coerce.number().positive('Enter an estimated budget'),
  accommodationReq: z.boolean().default(false),
  hotelCategory:    z.nativeEnum(HotelCategory).optional(),
  advanceRequired:  z.boolean().default(false),
})

type FormData = z.infer<typeof schema>

const travelTypeOpts    = [{ value: TravelType.DOMESTIC, label: 'Domestic' }, { value: TravelType.INTERNATIONAL, label: 'International' }]
const tripTypeOpts      = [{ value: TripType.ROUND_TRIP, label: 'Round Trip' }, { value: TripType.MULTI_CITY, label: 'Multi-City' }]
const travelModeOpts    = [{ value: TravelMode.FLIGHT, label: 'Flight' }, { value: TravelMode.TRAIN, label: 'Train' }, { value: TravelMode.CAR, label: 'Car' }]
const purposeOpts       = [
  { value: TravelPurpose.CLIENT_MEETING,    label: 'Client Meeting' },
  { value: TravelPurpose.CONFERENCE,        label: 'Conference' },
  { value: TravelPurpose.TRAINING,          label: 'Training' },
  { value: TravelPurpose.DEPLOYMENT,        label: 'Deployment' },
  { value: TravelPurpose.AUDIT,             label: 'Audit' },
  { value: TravelPurpose.EMERGENCY_SUPPORT, label: 'Emergency Support' },
  { value: TravelPurpose.OTHER,             label: 'Other' },
]
const hotelCategoryOpts = [
  { value: HotelCategory.BUDGET,   label: 'Budget' },
  { value: HotelCategory.STANDARD, label: 'Standard' },
  { value: HotelCategory.PREMIUM,  label: 'Premium' },
]

export default function EditTripPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [changesNote, setChangesNote] = useState<string | undefined>()

  const { register, handleSubmit, control, watch, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
  })

  const accommodationReq = watch('accommodationReq')

  useEffect(() => {
    api.get(`/travel-requests/${id}`)
      .then(r => {
        const t = r.data
        if (t.status !== RequestStatus.CHANGES_REQUESTED) {
          router.replace(`/employee/trips/${id}`)
          return
        }
        setChangesNote(t.changesRequested)
        reset({
          travelType:       t.travelType,
          tripType:         t.tripType,
          destination:      t.destinations?.[0] ?? '',
          startDate:        t.startDate?.slice(0, 10),
          endDate:          t.endDate?.slice(0, 10),
          travelMode:       t.travelMode,
          purpose:          t.purpose,
          purposeDetails:   t.purposeDetails ?? '',
          estimatedBudget:  Number(t.estimatedBudget),
          accommodationReq: t.accommodationReq ?? false,
          hotelCategory:    t.hotelCategory ?? undefined,
          advanceRequired:  t.advanceRequired ?? false,
        })
      })
      .catch(() => setError('Failed to load request'))
      .finally(() => setLoading(false))
  }, [id])

  const onSubmit = async (data: FormData) => {
    setSubmitting(true)
    setError('')
    try {
      await api.patch(`/travel-requests/${id}`, {
        travelType:       data.travelType,
        tripType:         data.tripType,
        destinations:     [data.destination],
        startDate:        data.startDate,
        endDate:          data.endDate,
        travelMode:       data.travelMode,
        purpose:          data.purpose,
        purposeDetails:   data.purposeDetails,
        estimatedBudget:  data.estimatedBudget,
        accommodationReq: data.accommodationReq,
        hotelCategory:    data.accommodationReq ? data.hotelCategory : undefined,
        advanceRequired:  data.advanceRequired,
      })
      await api.post(`/travel-requests/${id}/submit`)
      router.push(`/employee/trips/${id}`)
    } catch (e: any) {
      const msg = e.response?.data?.message
      setError(Array.isArray(msg) ? msg.join(', ') : (msg ?? 'Failed to update request'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <PageLoader />

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-5">
      <Header title="Edit Travel Request" subtitle="Update your request and resubmit for approval" />

      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="text-slate-500 hover:text-slate-700 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
      </div>

      {changesNote && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-sm font-semibold text-amber-800">Reviewer's feedback</p>
          <p className="text-sm text-amber-700 mt-1">{changesNote}</p>
        </div>
      )}

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Card>
          <CardHeader title="Trip Details" />
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Controller name="travelType" control={control} render={({ field }) => (
              <Select id="travelType" label="Travel Type" options={travelTypeOpts} error={errors.travelType?.message} {...field} />
            )} />
            <Controller name="tripType" control={control} render={({ field }) => (
              <Select id="tripType" label="Trip Type" options={tripTypeOpts} error={errors.tripType?.message} {...field} />
            )} />
            <div className="sm:col-span-2">
              <Input id="destination" label="Destination" placeholder="City or country" error={errors.destination?.message} {...register('destination')} />
            </div>
            <Input id="startDate" label="Departure Date" type="date" error={errors.startDate?.message} {...register('startDate')} />
            <Input id="endDate" label="Return Date" type="date" error={errors.endDate?.message} {...register('endDate')} />
            <Controller name="travelMode" control={control} render={({ field }) => (
              <Select id="travelMode" label="Mode of Travel" options={travelModeOpts} error={errors.travelMode?.message} {...field} />
            )} />
            <Controller name="purpose" control={control} render={({ field }) => (
              <Select id="purpose" label="Purpose" options={purposeOpts} error={errors.purpose?.message} {...field} />
            )} />
            <div className="sm:col-span-2">
              <Textarea id="purposeDetails" label="Purpose Details (optional)" rows={2} placeholder="Briefly describe the purpose of travel." {...register('purposeDetails')} />
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Accommodation & Advance" />
          <div className="mt-4 space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-indigo-600" {...register('accommodationReq')} />
              <span className="text-sm font-medium text-slate-700">Hotel accommodation required</span>
            </label>
            {accommodationReq && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <Controller name="hotelCategory" control={control} render={({ field }) => (
                  <Select id="hotelCategory" label="Hotel Category" options={hotelCategoryOpts} {...field} value={field.value ?? ''} />
                )} />
              </div>
            )}
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-indigo-600" {...register('advanceRequired')} />
              <span className="text-sm font-medium text-slate-700">Travel advance required</span>
            </label>
          </div>
        </Card>

        <Card>
          <CardHeader title="Budget" />
          <div className="mt-4">
            <Input id="estimatedBudget" label="Estimated Budget (PKR)" type="number" step="0.01" placeholder="0.00" error={errors.estimatedBudget?.message} {...register('estimatedBudget')} />
          </div>
        </Card>

        <div className="flex justify-between">
          <Button type="button" variant="outline" onClick={() => router.back()} className="gap-2">
            <ArrowLeft className="w-4 h-4" />Cancel
          </Button>
          <Button type="submit" loading={submitting} className="gap-2">
            <Send className="w-4 h-4" />Resubmit Request
          </Button>
        </div>
      </form>
    </div>
  )
}
