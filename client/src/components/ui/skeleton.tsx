import { cn } from '@/lib/utils'

interface SkeletonProps {
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative overflow-hidden rounded-[1.1rem] bg-[linear-gradient(120deg,rgba(226,232,240,0.8)_0%,rgba(255,255,255,0.95)_26%,rgba(219,234,254,0.9)_44%,rgba(226,232,240,0.82)_100%)]',
        'before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.5s_ease-in-out_infinite] before:bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.7)_45%,transparent_100%)]',
        className
      )}
    />
  )
}
