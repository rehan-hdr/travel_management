import { cn } from '@/lib/utils'
import { ReactNode } from 'react'
import { LucideIcon } from 'lucide-react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  iconColor?: string
  iconBg?: string
  trend?: { value: number; label: string }
  className?: string
}

export function StatCard({ label, value, icon: Icon, iconColor = 'text-indigo-600', iconBg = 'bg-indigo-50', trend, className }: StatCardProps) {
  return (
    <div className={cn('bg-white rounded-xl border border-slate-200 shadow-sm p-5', className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-slate-500 font-medium truncate">{label}</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 tracking-tight">{value}</p>
          {trend && (
            <div className={cn('flex items-center gap-1 mt-2 text-xs font-medium',
              trend.value > 0 ? 'text-emerald-600' : trend.value < 0 ? 'text-red-500' : 'text-slate-500'
            )}>
              {trend.value > 0 ? <TrendingUp className="w-3 h-3" /> : trend.value < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
              {trend.label}
            </div>
          )}
        </div>
        <div className={cn('rounded-lg p-2.5 shrink-0 ml-3', iconBg)}>
          <Icon className={cn('w-5 h-5', iconColor)} strokeWidth={1.75} />
        </div>
      </div>
    </div>
  )
}
