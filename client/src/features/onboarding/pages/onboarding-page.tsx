import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { LoadingState } from '@/components/ui/loading-state'
import { useAuth } from '@/features/auth/auth-context'
import { OnboardingFooter } from '@/features/onboarding/components/onboarding-footer'
import { OnboardingHeader } from '@/features/onboarding/components/onboarding-header'
import { OnboardingHero } from '@/features/onboarding/components/onboarding-hero'
import { OnboardingManualBuilder } from '@/features/onboarding/components/onboarding-manual-builder'
import { OnboardingOptionCard } from '@/features/onboarding/components/onboarding-option-card'
import { OnboardingTrustStrip } from '@/features/onboarding/components/onboarding-trust-strip'
import { OnboardingUploadBuilder } from '@/features/onboarding/components/onboarding-upload-builder'
import {
  footerLinks,
  onboardingOptions,
} from '@/features/onboarding/lib/onboarding-content'
import { APP_ROUTES } from '@/lib/constants'

export function OnboardingPage() {
  const { isAuthenticated, isReady, user } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const method = searchParams.get('method')
  const isManualMode = method === 'manual'
  const isUploadMode = method === 'upload'

  useEffect(() => {
    if (!isReady || !isAuthenticated) {
      return
    }

    if (user && !user.needsOnboarding) {
      navigate(APP_ROUTES.profile, { replace: true })
    }
  }, [isAuthenticated, isReady, navigate, user])

  if (!isReady) {
    return <LoadingState className="min-h-screen" label="Loading onboarding" />
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-white text-slate-900">
      <div className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(circle_at_top_left,#ffffff_0%,#f6f9ff_32%,#edf3ff_72%,#e8efff_100%)]" />
      <div className="pointer-events-none absolute -right-[10%] top-20 -z-10 h-[32rem] w-[32rem] rounded-full bg-blue-100/65 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-20 -left-[8%] -z-10 h-[24rem] w-[24rem] rounded-full bg-indigo-50/80 blur-[110px]" />

      <OnboardingHeader />

      {isManualMode ? (
        <main className="px-6 py-8 md:px-8 md:py-10">
          <OnboardingManualBuilder />
        </main>
      ) : isUploadMode ? (
        <main className="px-6 py-8 md:px-8 md:py-10">
          <OnboardingUploadBuilder />
        </main>
      ) : (
        <>
          <main className="flex min-h-[calc(100svh-13rem)] flex-col items-center justify-center px-6 py-16 md:px-8 md:py-20">
            <OnboardingHero />

            <div className="mt-14 grid w-full max-w-5xl gap-6 md:grid-cols-2">
              {onboardingOptions.map((option) => (
                <OnboardingOptionCard key={option.title} option={option} />
              ))}
            </div>

            <OnboardingTrustStrip />
          </main>

          <OnboardingFooter links={footerLinks} />
        </>
      )}
    </div>
  )
}
