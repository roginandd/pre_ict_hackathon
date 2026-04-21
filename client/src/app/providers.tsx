import { Suspense, type PropsWithChildren } from 'react'
import { AuthProvider } from '@/features/auth/auth-context'
import { LoadingScreen } from '@/components/shared/loading-screen'
import { ToastProvider } from '@/components/shared/toast-provider'

export function Providers({ children }: PropsWithChildren) {
  return (
    <ToastProvider>
      <Suspense fallback={<LoadingScreen />}>
        <AuthProvider>{children}</AuthProvider>
      </Suspense>
    </ToastProvider>
  )
}
