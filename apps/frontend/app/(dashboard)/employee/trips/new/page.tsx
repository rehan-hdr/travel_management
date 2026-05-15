'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, ArrowRight, Send } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/Card'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Alert } from '@/components/ui/Alert'
import { Header } from '@/components/layout/Header'
import api from '@/lib/api'
import { TravelType, TripType, TravelMode, TravelPurpose, HotelCategory } from '@/lib/types'

const schema = z.object({
  travelType:      z.nativeEnum(TravelType),
  tripType:        z.nativeEnum(TripType),
  destination:     z.string().min(2, 'Enter a destination'),
  startDate:       z.string().min(1, 'Required'),
  endDate:         z.string().min(1, 'Required'),
  travelMode:      z.nativeEnum(TravelMode),
  purpose:         z.nativeEnum(TravelPurpose),
  purposeDetails:  z.string().optional(),
  estimatedBudget: z.coerce.number().positive('Enter an estimated budget'),
  accommodationReq: z.boolean().default(false),
  hotelCategory:   z.nativeEnum(HotelCategory).optional(),
  hotelCheckIn:    z.string().optional(),
  hotelCheckOut:   z.string().optional(),
  advanceRequired: z.boolean().default(false),
})

type FormData = z.infer<typeof schema>

const travelTypeOpts   = [{ value: TravelType.DOMESTIC, label: 'Domestic' }, { value: TravelType.INTERNATIONAL, label: 'International' }]
const tripTypeOpts     = [{ value: TripType.ROUND_TRIP, label: 'Round Trip' }, { value: TripType.MULTI_CITY, label: 'Multi-City' }]
const travelModeOpts   = [{ value: TravelMode.FLIGHT, label: 'Flight' }, { value: TravelMode.TRAIN, label: 'Train' }, { value: TravelMode.CAR, label: 'Car' }]
const purposeOpts      = [
  { value: TravelPurpose.CLIENT_MEETING, label: 'Client Meeting' },
  { value: TravelPurpose.CONFERENCE,     label: 'Conference' },
  { value: TravelPurpose.TRAINING,       label: 'Training' },
  { value: TravelPurpose.DEPLOYMENT,     label: 'Deployment' },
  { value: TravelPurpose.AUDIT,          label: 'Audit' },
  { value: TravelPurpose.EMERGENCY_SUPPORT, label: 'Emergency Support' },
  { value: TravelPurpose.OTHER,          label: 'Other' },
]
const hotelCategoryOpts = [
  { value: HotelCategory.BUDGET,   label: 'Budget' },
  { value: HotelCategory.STANDARD, label: 'Standard' },
  { value: HotelCategory.PREMIUM,  label: 'Premium' },
]

type Step = 1 | 2 | 3

export default function NewTripPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>(1)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, control, watch, trigger, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      travelType: TravelType.DOMESTIC,
      tripType: TripType.ROUND_TRIP,
      travelMode: TravelMode.FLIGHT,
      purpose: TravelPurpose.CLIENT_MEETING,
      accommodationReq: false,
      advanceRequired: false,
    },
  })

  const accommodationReq = watch('accommodationReq')

  const goToStep2 = async () => {
    const ok = await trigger(['travelType', 'tripType', 'destination', 'startDate', 'endDate', 'travelMode', 'purpose'])
    if (ok) setStep(2)
  }

  const goToStep3 = () => setStep(3)

  const onSubmit = async (data: FormData) => {
    setSubmitting(true)
    setError('')
    try {
      // Backend expects destinations as array, startDate/endDate
      const payload = {
        travelType: data.travelType,
        tripType: data.tripType,
        destinations: [data.destination],
        startDate: data.startDate,
        endDate: data.endDate,
        travelMode: data.travelMode,
        purpose: data.purpose,
        purposeDetails: data.purposeDetails,
        estimatedBudget: data.estimatedBudget,
        accommodationReq: data.accommodationReq,
        hotelCategory: data.accommodationReq ? data.hotelCategory : undefined,
        advanceRequired: data.advanceRequired,
      }
      const res = await api.post('/travel-requests', payload)
      await api.post(`/travel-requests/${res.data.id}/submit`)
      router.push('/employee/trips')
    } catch (e: any) {
      const msg = e.response?.data?.message
      setError(Array.isArray(msg) ? msg.join(', ') : (msg ?? 'Failed to submit request'))
    } finally {
      setSubmitting(false)
    }
  }

  const steps = [
    { n: 1, label: 'Trip Details' },
    { n: 2, label: 'Accommodation' },
    { n: 3, label: 'Budget & Review' },
  ]

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-5">
      <Header title="New Travel Request" subtitle="Fill in the details to submit for approval" />

      {/* Step indicator */}
      <div className="flex items-center">
        {steps.map((s, i) => (
          <div key={s.n} className="flex items-center flex-1 last:flex-none">
            <div className={`flex items-center gap-2 ${step >= s.n ? 'text-indigo-600' : 'text-slate-400'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold border-2 transition-colors ${step > s.n ? 'bg-indigo-600 border-indigo-600 text-white' : step === s.n ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-slate-200 text-slate-400 bg-white'}`}>{s.n}</div>
              <span className="text-sm font-medium hidden sm:block">{s.label}</span>
            </div>
            {i < steps.length - 1 && <div className={`flex-1 h-px mx-3 ${step > s.n ? 'bg-indigo-600' : 'bg-slate-200'}`} />}
          </div>
        ))}
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Step 1 */}
        {step === 1 && (
          <Card>
            <CardHeader title="Trip Details" subtitle="Where are you going and when?" />
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Controller name="travelType" control={control} render={({ field }) => (
                <Select id="travelType" label="Travel Type" options={travelTypeOpts} error={errors.travelType?.message} {...field} />
              )} />
              <Controller name="tripType" control={control} render={({ field }) => (
                <Select id="tripType" label="Trip Type" options={tripTypeOpts} error={errors.tripType?.message} {...field} />
              )} />
              <div className="sm:col-span-2">
                <Input id="destination" label="Destination" placeholder="City or country" list="pk-cities" error={errors.destination?.message} {...register('destination')} />
                <datalist id="pk-cities">
                  <option value="Islamabad" />
                  <option value="Lahore" />
                  <option value="Karachi" />
                  <option value="Peshawar" />
                  <option value="Quetta" />
                  <option value="Multan" />
                  <option value="Faisalabad" />
                  <option value="Rawalpindi" />
                  <option value="Sialkot" />
                  <option value="Hyderabad" />
                  <option value="Gujranwala" />
                  <option value="Abbottabad" />
                </datalist>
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
            <div className="mt-5 flex justify-end">
              <Button type="button" onClick={goToStep2} className="gap-2">Next <ArrowRight className="w-4 h-4" /></Button>
            </div>
          </Card>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <Card>
            <CardHeader title="Accommodation" subtitle="Do you need a hotel?" />
            <div className="mt-4 space-y-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-indigo-600" {...register('accommodationReq')} />
                <span className="text-sm font-medium text-slate-700">Hotel accommodation required</span>
              </label>
              {accommodationReq && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <Controller name="hotelCategory" control={control} render={({ field }) => (
                    <Select id="hotelCategory" label="Hotel Category" options={hotelCategoryOpts} {...field} value={field.value ?? ''} />
                  )} />
                  <div />
                  <Input id="hotelCheckIn" label="Check-in Date" type="date" {...register('hotelCheckIn')} />
                  <Input id="hotelCheckOut" label="Check-out Date" type="date" {...register('hotelCheckOut')} />
                </div>
              )}
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-indigo-600" {...register('advanceRequired')} />
                <span className="text-sm font-medium text-slate-700">Travel advance required</span>
              </label>
            </div>
            <div className="mt-5 flex justify-between">
              <Button type="button" variant="outline" onClick={() => setStep(1)} className="gap-2"><ArrowLeft className="w-4 h-4" />Back</Button>
              <Button type="button" onClick={goToStep3} className="gap-2">Next <ArrowRight className="w-4 h-4" /></Button>
            </div>
          </Card>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <Card>
            <CardHeader title="Budget & Review" subtitle="Confirm your estimated costs" />
            <div className="mt-4">
              <Input id="estimatedBudget" label="Estimated Budget (PKR)" type="number" step="0.01" placeholder="0.00" error={errors.estimatedBudget?.message} {...register('estimatedBudget')} />
            </div>
            <div className="mt-5 flex justify-between">
              <Button type="button" variant="outline" onClick={() => setStep(2)} className="gap-2"><ArrowLeft className="w-4 h-4" />Back</Button>
              <Button type="submit" loading={submitting} className="gap-2"><Send className="w-4 h-4" />Submit Request</Button>
            </div>
          </Card>
        )}
      </form>
    </div>
  )
}
