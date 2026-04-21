import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LoadingStateProps {
  className?: string
  label?: string
}

export function LoadingState({ className, label = 'Loading...' }: LoadingStateProps) {
  return (
    <div className={cn('flex items-center justify-center gap-3 text-sm text-muted-foreground', className)}>
      <LoaderCircle className="animate-spin" />
      <span>{label}</span>
    </div>
  )
}
