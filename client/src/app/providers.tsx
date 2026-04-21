import { Suspense, type PropsWithChildren } from 'react'
import { LoadingScreen } from '@/components/shared/loading-screen'

export function Providers({ children }: PropsWithChildren) {
  return <Suspense fallback={<LoadingScreen />}>{children}</Suspense>
}
