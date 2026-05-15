'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plane, CheckCircle, Globe, FileText, Shield } from 'lucide-react'
import { useAuthStore } from '@/store/auth.store'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Alert } from '@/components/ui/Alert'
import api from '@/lib/api'

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

type FormData = z.infer<typeof schema>

const roleRedirects: Record<string, string> = {
  EMPLOYEE: '/employee',
  MANAGER: '/manager',
  HR_ADMIN: '/hr',
  FINANCE: '/finance',
}

const features = [
  { icon: Globe, text: 'Domestic & international travel requests' },
  { icon: CheckCircle, text: 'Multi-level approval workflow' },
  { icon: FileText, text: 'Expense claims & reimbursements' },
  { icon: Shield, text: 'Document management & compliance' },
]

export default function LoginPage() {
  const router = useRouter()
  const { setAuth } = useAuthStore()
  const [error, setError] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setError('')
    try {
      const res = await api.post('/auth/login', data)
      setAuth(res.data.access_token, res.data.user)
      router.push(roleRedirects[res.data.user.role] ?? '/employee')
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Invalid email or password')
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel – branding */}
      <div className="hidden lg:flex lg:w-5/12 xl:w-1/2 flex-col justify-between bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 p-12 relative overflow-hidden">
        {/* Background dots */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full"
            style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        </div>

        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/20">
              <Plane className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <p className="font-bold text-white tracking-tight">Walee</p>
              <p className="text-indigo-300 text-xs">Travel Management System</p>
            </div>
          </div>

          <div className="mt-16">
            <h1 className="text-3xl xl:text-4xl font-bold text-white leading-snug">
              Streamline your <br />
              <span className="text-indigo-300">corporate travel</span>
            </h1>
            <p className="mt-4 text-indigo-200 text-sm leading-relaxed max-w-xs">
              From request to reimbursement — manage every aspect of business travel in one place.
            </p>
          </div>

          <ul className="mt-12 space-y-4">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-indigo-300" strokeWidth={1.75} />
                </div>
                <span className="text-sm text-indigo-100">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-indigo-400 text-xs">
          © {new Date().getFullYear()} Walee — Travel Management System
        </p>
      </div>

      {/* Right panel – login form */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-slate-50">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Plane className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-900">Walee TMS</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
            <p className="text-sm text-slate-500 mt-1">Sign in to your account to continue</p>
          </div>

          {error && (
            <Alert type="error" message={error} onClose={() => setError('')} className="mb-5" />
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              id="email"
              label="Email address"
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              id="password"
              label="Password"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              error={errors.password?.message}
              {...register('password')}
            />
            <Button type="submit" className="w-full mt-2" size="lg" loading={isSubmitting}>
              Sign in
            </Button>
          </form>

          <div className="mt-8 p-4 rounded-xl bg-white border border-slate-200">
            <p className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wide">Demo accounts</p>
            <div className="space-y-1.5 text-xs text-slate-600">
              {[
                { role: 'Employee', email: 'employee@tms.com', pw: 'Employee@123' },
                { role: 'Manager',  email: 'manager@tms.com',  pw: 'Manager@123' },
                { role: 'HR Admin', email: 'hr@tms.com',        pw: 'HrAdmin@123' },
                { role: 'Finance',  email: 'finance@tms.com',   pw: 'Finance@123' },
              ].map(({ role, email, pw }) => (
                <div key={role} className="flex items-center justify-between gap-2">
                  <span className="text-slate-400 w-16 shrink-0">{role}</span>
                  <span className="font-mono truncate">{email}</span>
                  <span className="font-mono text-slate-400 shrink-0">{pw}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
