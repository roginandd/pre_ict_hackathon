import { Suspense, type PropsWithChildren } from 'react'

export function Providers({ children }: PropsWithChildren) {
  return <Suspense fallback={<div className="app-loading">Loading...</div>}>{children}</Suspense>
}
