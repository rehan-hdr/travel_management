import { cn } from '@/lib/utils'
import { getStatusMeta, getExpenseStatusMeta } from '@/lib/utils'
import { RequestStatus, ExpenseStatus } from '@/lib/types'

interface BadgeProps {
  children: React.ReactNode
  className?: string
}

export function Badge({ children, className }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', className)}>
      {children}
    </span>
  )
}

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  const { label, color } = getStatusMeta(status)
  return <Badge className={color}>{label}</Badge>
}

export function ExpenseStatusBadge({ status }: { status: ExpenseStatus }) {
  const { label, color } = getExpenseStatusMeta(status)
  return <Badge className={color}>{label}</Badge>
}
