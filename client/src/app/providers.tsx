import { Suspense, type PropsWithChildren } from 'react'
import { LoadingScreen } from '@/components/shared/loading-screen'
import { ToastProvider } from '@/components/shared/toast-provider'

export function Providers({ children }: PropsWithChildren) {
  return (
    <ToastProvider>
      <Suspense fallback={<LoadingScreen />}>{children}</Suspense>
    </ToastProvider>
  )
}
