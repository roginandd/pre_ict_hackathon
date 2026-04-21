import { Suspense, type PropsWithChildren } from 'react'
<<<<<<< HEAD
import { AuthProvider } from '@/features/auth/auth-context'
import { LoadingState } from '@/components/ui/loading-state'

export function Providers({ children }: PropsWithChildren) {
  return (
    <Suspense fallback={<LoadingState className="min-h-screen" label="Loading application" />}>
      <AuthProvider>{children}</AuthProvider>
    </Suspense>
  )
=======
import { LoadingScreen } from '@/components/shared/loading-screen'

export function Providers({ children }: PropsWithChildren) {
  return <Suspense fallback={<LoadingScreen />}>{children}</Suspense>
>>>>>>> 136e2b779e5fffd7726bced3692907f0c6ded7e2
}
