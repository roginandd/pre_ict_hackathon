import type { ReactNode } from 'react'

interface EmptyStateProps {
  action?: ReactNode
  description: string
  icon?: ReactNode
  title: string
}

export function EmptyState({
  action,
  description,
  icon = 'i',
  title,
}: EmptyStateProps) {
  return (
    <div className="empty-state panel panel--padded panel--muted">
      <div aria-hidden="true" className="empty-state__icon">
        {icon}
      </div>
      <h2 className="empty-state__title">{title}</h2>
      <p className="empty-state__description">{description}</p>
      {action}
    </div>
  )
}
