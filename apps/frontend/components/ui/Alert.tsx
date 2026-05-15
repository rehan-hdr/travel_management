'use client'

import { ReactNode } from 'react'
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react'
import { cn } from '@/lib/utils'

type AlertType = 'success' | 'error' | 'warning' | 'info'

interface AlertProps {
  type: AlertType
  title?: string
  message: string
  onClose?: () => void
  className?: string
}

const config: Record<AlertType, { icon: ReactNode; classes: string }> = {
  success: { icon: <CheckCircle className="w-4 h-4 text-emerald-600" />, classes: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
  error:   { icon: <XCircle className="w-4 h-4 text-red-600" />,     classes: 'bg-red-50 border-red-200 text-red-800' },
  warning: { icon: <AlertCircle className="w-4 h-4 text-amber-600" />, classes: 'bg-amber-50 border-amber-200 text-amber-800' },
  info:    { icon: <Info className="w-4 h-4 text-blue-600" />,        classes: 'bg-blue-50 border-blue-200 text-blue-800' },
}

export function Alert({ type, title, message, onClose, className }: AlertProps) {
  const { icon, classes } = config[type]
  return (
    <div className={cn('flex items-start gap-3 p-4 rounded-lg border', classes, className)}>
      <div className="shrink-0 mt-0.5">{icon}</div>
      <div className="flex-1 min-w-0">
        {title && <p className="font-medium text-sm">{title}</p>}
        <p className={cn('text-sm', title && 'mt-0.5 opacity-80')}>{message}</p>
      </div>
      {onClose && (
        <button onClick={onClose} className="shrink-0 opacity-60 hover:opacity-100 transition-opacity">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}

interface EmptyStateProps {
  icon: ReactNode
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-4 text-slate-400">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      {description && <p className="text-sm text-slate-500 mt-1 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
