import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react'
import { createPortal } from 'react-dom'

import { Toast, type ToastVariant } from '@/components/ui/toast'

interface ToastInput {
  description?: string
  duration?: number
  title: string
}

interface ToastRecord extends ToastInput {
  id: string
  variant: ToastVariant
}

interface ToastContextValue {
  dismiss: (id: string) => void
  error: (input: ToastInput) => void
  success: (input: ToastInput) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: PropsWithChildren) {
  const [toasts, setToasts] = useState<ToastRecord[]>([])
  const timeoutMapRef = useRef<Map<string, number>>(new Map())

  const dismiss = useCallback((id: string) => {
    const timeoutId = timeoutMapRef.current.get(id)
    if (timeoutId) {
      window.clearTimeout(timeoutId)
      timeoutMapRef.current.delete(id)
    }

    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const pushToast = useCallback(
    (variant: ToastVariant, input: ToastInput) => {
      const id = crypto.randomUUID()
      const duration = input.duration ?? 4000

      setToasts((current) => [...current, { ...input, id, variant }])

      const timeoutId = window.setTimeout(() => {
        dismiss(id)
      }, duration)

      timeoutMapRef.current.set(id, timeoutId)
    },
    [dismiss]
  )

  useEffect(() => {
    return () => {
      timeoutMapRef.current.forEach((timeoutId) => {
        window.clearTimeout(timeoutId)
      })
      timeoutMapRef.current.clear()
    }
  }, [])

  const value = useMemo<ToastContextValue>(
    () => ({
      dismiss,
      error: (input) => pushToast('error', input),
      success: (input) => pushToast('success', input),
    }),
    [dismiss, pushToast]
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport onDismiss={dismiss} toasts={toasts} />
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)

  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }

  return context
}

function ToastViewport({
  onDismiss,
  toasts,
}: {
  onDismiss: (id: string) => void
  toasts: ToastRecord[]
}) {
  if (typeof document === 'undefined') {
    return null
  }

  return createPortal(
    <div className="pointer-events-none fixed right-4 top-4 z-[120] flex w-[min(100vw-2rem,24rem)] flex-col gap-3 md:right-6 md:top-6">
      {toasts.map((toast) => (
        <Toast
          description={toast.description}
          id={toast.id}
          key={toast.id}
          onDismiss={onDismiss}
          title={toast.title}
          variant={toast.variant}
        />
      ))}
    </div>,
    document.body
  )
}
