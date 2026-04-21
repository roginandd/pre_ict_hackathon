import { CheckCircle2, CircleAlert, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type ToastVariant = 'error' | 'success'

interface ToastProps {
  description?: string
  id: string
  onDismiss: (id: string) => void
  title: string
  variant: ToastVariant
}

export function Toast({ description, id, onDismiss, title, variant }: ToastProps) {
  const isSuccess = variant === 'success'

  return (
    <div
      className={cn(
        'pointer-events-auto w-full max-w-sm rounded-[1.4rem] border p-4 shadow-[0_28px_80px_-42px_rgba(15,23,42,0.35)] backdrop-blur-xl',
        'animate-in slide-in-from-top-4 fade-in duration-200',
        isSuccess
          ? 'border-emerald-200/80 bg-white/95 text-slate-950'
          : 'border-rose-200/80 bg-white/95 text-slate-950'
      )}
      role="status"
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl',
            isSuccess ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
          )}
        >
          {isSuccess ? <CheckCircle2 className="size-5" /> : <CircleAlert className="size-5" />}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold tracking-[-0.02em] text-slate-950">{title}</p>
          {description ? <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p> : null}
        </div>

        <Button
          aria-label="Dismiss notification"
          className="size-8 rounded-full text-slate-500 hover:text-slate-950"
          onClick={() => onDismiss(id)}
          size="icon"
          variant="ghost"
        >
          <X className="size-4" />
        </Button>
      </div>
    </div>
  )
}
