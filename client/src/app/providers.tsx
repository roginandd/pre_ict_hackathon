import { Suspense, type PropsWithChildren } from 'react'
import { AuthProvider } from '@/features/auth/auth-context'
import { LoadingState } from '@/components/ui/loading-state'

export function Providers({ children }: PropsWithChildren) {
  return (
    <Suspense fallback={<LoadingState className="min-h-screen" label="Loading application" />}>
      <AuthProvider>{children}</AuthProvider>
    </Suspense>
  )
}
