'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth.store'
import { Spinner } from '@/components/ui/Spinner'

const roleRedirects: Record<string, string> = {
  EMPLOYEE: '/employee',
  MANAGER: '/manager',
  HR_ADMIN: '/hr',
  FINANCE: '/finance',
}

export default function Home() {
  const router = useRouter()
  const { token, user } = useAuthStore()

  useEffect(() => {
    if (!token || !user) {
      router.replace('/login')
    } else {
      router.replace(roleRedirects[user.role] ?? '/login')
    }
  }, [token, user, router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <Spinner size="lg" />
    </div>
  )
}
