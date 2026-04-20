import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface PageHeaderProps {
  action?: ReactNode
  className?: string
  description?: string
  eyebrow?: string
  title: string
}

export function PageHeader({ action, className, description, eyebrow, title }: PageHeaderProps) {
  return (
    <header className={cn('page-header', className)}>
      <div className="page-header__body">
        {eyebrow ? <span className="page-header__eyebrow">{eyebrow}</span> : null}
        <h1 className="page-header__title">{title}</h1>
        {description ? <p className="page-header__description">{description}</p> : null}
      </div>

      {action ? <div className="page-header__action">{action}</div> : null}
    </header>
  )
}
