'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth.store'
import { cn, getInitials } from '@/lib/utils'
import {
  LayoutDashboard, Map, Plus, Receipt, CheckSquare, Users,
  FileText, ShieldCheck, DollarSign, BarChart3, LogOut,
  Plane
} from 'lucide-react'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
}

const navByRole: Record<string, NavItem[]> = {
  EMPLOYEE: [
    { label: 'Dashboard',   href: '/employee',           icon: LayoutDashboard },
    { label: 'My Trips',    href: '/employee/trips',     icon: Map },
    { label: 'New Request', href: '/employee/trips/new', icon: Plus },
    { label: 'Expenses',    href: '/employee/expenses',  icon: Receipt },
  ],
  MANAGER: [
    { label: 'Dashboard',    href: '/manager',             icon: LayoutDashboard },
    { label: 'Approvals',    href: '/manager/approvals',   icon: CheckSquare },
    { label: 'Team Travel',  href: '/manager/team',        icon: Users },
  ],
  HR_ADMIN: [
    { label: 'Dashboard',      href: '/hr',               icon: LayoutDashboard },
    { label: 'All Requests',   href: '/hr/requests',      icon: FileText },
    { label: 'Verifications',  href: '/hr/verifications', icon: ShieldCheck },
  ],
  FINANCE: [
    { label: 'Dashboard',      href: '/finance',             icon: LayoutDashboard },
    { label: 'Budget Approvals', href: '/finance/approvals', icon: DollarSign },
    { label: 'Expense Claims',  href: '/finance/expenses',   icon: Receipt },
  ],
}

const roleBadge: Record<string, string> = {
  EMPLOYEE: 'Employee',
  MANAGER: 'Manager',
  HR_ADMIN: 'HR Admin',
  FINANCE: 'Finance',
}

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuthStore()

  const navItems = user ? navByRole[user.role] ?? [] : []

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  return (
    <aside className="w-64 shrink-0 flex flex-col bg-white border-r border-slate-200 h-screen sticky top-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-slate-100">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
          <Plane className="w-4 h-4 text-white" strokeWidth={2} />
        </div>
        <div>
          <span className="text-sm font-bold text-slate-900 tracking-tight">Walee</span>
          <p className="text-[10px] text-slate-400 -mt-0.5 leading-none">Travel Management</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold px-3 mb-2">
          {roleBadge[user?.role ?? ''] ?? 'Menu'}
        </p>
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || (href !== `/${user?.role?.toLowerCase()}` && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-100 group',
                active
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              )}
            >
              <Icon className={cn('w-4 h-4 shrink-0', active ? 'text-white' : 'text-slate-400 group-hover:text-slate-600')} strokeWidth={1.75} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* User card */}
      <div className="p-3 border-t border-slate-100">
        <div className="flex items-center gap-3 px-2 py-2.5 rounded-lg">
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
            <span className="text-xs font-semibold text-indigo-700">
              {user ? getInitials(user.firstName, user.lastName) : '?'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-800 truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="shrink-0 text-slate-400 hover:text-red-500 transition-colors p-1"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
