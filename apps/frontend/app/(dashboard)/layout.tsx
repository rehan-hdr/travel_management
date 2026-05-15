'use client'

import { useEffect, useState, ReactNode } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuthStore } from '@/store/auth.store'
import { Sidebar } from '@/components/layout/Sidebar'
import { PageLoader } from '@/components/ui/Spinner'

const routeHeaders: Record<string, { title: string; subtitle?: string }> = {
  '/employee':          { title: 'Dashboard',      subtitle: 'Overview of your travel activity' },
  '/employee/trips':    { title: 'My Trips',        subtitle: 'All your travel requests' },
  '/employee/trips/new':{ title: 'New Request',     subtitle: 'Submit a travel request' },
  '/employee/expenses': { title: 'Expenses',        subtitle: 'Your expense claims' },
  '/manager':           { title: 'Dashboard',      subtitle: "Your team's travel overview" },
  '/manager/approvals': { title: 'Approvals',       subtitle: 'Pending requests awaiting your review' },
  '/manager/team':      { title: 'Team Travel',     subtitle: "All team members' trips" },
  '/hr':                { title: 'Dashboard',      subtitle: 'HR travel management overview' },
  '/hr/requests':       { title: 'All Requests',    subtitle: 'Every travel request in the system' },
  '/hr/verifications':  { title: 'Verifications',   subtitle: 'Documents awaiting verification' },
  '/finance':           { title: 'Dashboard',      subtitle: 'Finance & budget overview' },
  '/finance/approvals': { title: 'Budget Approvals', subtitle: 'Requests pending financial approval' },
  '/finance/expenses':  { title: 'Expense Claims',  subtitle: 'Submitted expense claims' },
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { token, user } = useAuthStore()
  const router = useRouter()
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    if (mounted && !token) router.replace('/login')
  }, [mounted, token, router])

  if (!mounted || !token || !user) return <PageLoader />

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
