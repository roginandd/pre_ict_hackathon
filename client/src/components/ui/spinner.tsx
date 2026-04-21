import { LoaderCircle } from 'lucide-react'

import { cn } from '@/lib/utils'

interface SpinnerProps {
  className?: string
  label?: string
}

export function Spinner({ className, label = 'Loading' }: SpinnerProps) {
  return (
    <span
      aria-label={label}
      className={cn('inline-flex items-center justify-center text-current', className)}
      role="status"
    >
      <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
    </span>
  )
}
