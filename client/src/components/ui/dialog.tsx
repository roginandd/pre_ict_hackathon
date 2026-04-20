import { useId, type MouseEvent, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface DialogProps {
  children: ReactNode
  className?: string
  description?: string
  footer?: ReactNode
  onClose: () => void
  open: boolean
  title: string
}

export function Dialog({
  children,
  className,
  description,
  footer,
  onClose,
  open,
  title,
}: DialogProps) {
  const titleId = useId()
  const descriptionId = useId()

  if (!open) {
    return null
  }

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  return (
    <div className="dialog__backdrop" onClick={handleBackdropClick} role="presentation">
      <div
        aria-describedby={description ? descriptionId : undefined}
        aria-labelledby={titleId}
        aria-modal="true"
        className={cn('dialog__panel', className)}
        role="dialog"
      >
        <div className="dialog__header">
          <div>
            <h2 className="dialog__title" id={titleId}>
              {title}
            </h2>
            {description ? (
              <p className="dialog__description" id={descriptionId}>
                {description}
              </p>
            ) : null}
          </div>

          <Button aria-label="Close dialog" onClick={onClose} size="sm" variant="ghost">
            Close
          </Button>
        </div>

        <div className="dialog__body">{children}</div>

        <div className="dialog__footer">{footer ?? <Button onClick={onClose}>Understood</Button>}</div>
      </div>
    </div>
  )
}
