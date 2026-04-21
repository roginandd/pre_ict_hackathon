import { useMemo, useState } from 'react'
import { ArrowRight, ClipboardPaste } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { LoadingState } from '@/components/ui/loading-state'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/features/auth/auth-context'
import { OnboardingManualPreview } from '@/features/onboarding/components/onboarding-manual-preview'
import {
  getManualCompletionScore,
  initialManualFormData,
  manualSteps,
  type ManualFormData,
} from '@/features/onboarding/lib/onboarding-manual-content'
import { apiClient, getApiErrorMessage } from '@/lib/axios'
import { APP_ROUTES } from '@/lib/constants'

export function OnboardingManualBuilder() {
  const { isAuthenticated, refreshUser } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState<ManualFormData>(initialManualFormData)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccessOpen, setIsSuccessOpen] = useState(false)

  const currentStep = manualSteps[0]
  const completionScore = useMemo(() => getManualCompletionScore(formData), [formData])

  const handleSubmit = async () => {
    if (!formData.resumeText.trim()) {
      setError('Paste your resume text before continuing.')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const form = new FormData()
      form.append('resumeText', formData.resumeText.trim())
      form.append('useAiCertNormalization', 'true')

      await apiClient.post('/users/me/applicant-profile/manual', form, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      await refreshUser()
      setIsSuccessOpen(true)
    } catch (submitError) {
      setError(getApiErrorMessage(submitError))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-8 lg:grid-cols-[minmax(0,1.15fr)_32rem] lg:items-start">
      <div className="flex min-w-0 flex-col gap-4">
        <Card className="rounded-[1.6rem] border-slate-200 bg-white/86 shadow-[0_22px_60px_-42px_rgba(37,99,235,0.18)] backdrop-blur-xl">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 md:px-8">
            <div className="flex items-center gap-4">
              <Badge className="rounded-xl px-4 py-2 text-lg font-bold" variant="default">
                {completionScore}%
              </Badge>
              <div>
                <p className="text-base font-medium text-slate-900">Resume content added</p>
                <p className="mt-1 text-sm text-slate-500">Paste once, then continue</p>
              </div>
            </div>

            <Button
              asChild
              className="rounded-xl px-4 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-950"
              size="sm"
              variant="ghost"
            >
              <Link to={APP_ROUTES.onboard}>Back to options</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="rounded-[1.8rem] border-slate-200 bg-white/88 shadow-[0_30px_80px_-48px_rgba(15,23,42,0.18)] backdrop-blur-xl">
          <CardHeader className="gap-3 px-6 pt-8 md:px-8 md:pt-10">
            <Badge
              className="w-fit rounded-full border-transparent bg-primary/7 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary"
              variant="secondary"
            >
              {currentStep.title}
            </Badge>
            <CardTitle className="text-4xl font-black tracking-[-0.05em] text-slate-950">
              {currentStep.title}
            </CardTitle>
            <CardDescription className="max-w-2xl text-base leading-7 text-slate-600">
              {currentStep.description}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6 px-6 pb-8 md:px-8 md:pb-10">
            {!isAuthenticated ? (
              <Alert variant="destructive">
                <AlertTitle>Sign in first</AlertTitle>
                <AlertDescription>
                  Manual onboarding writes to protected backend profile state. Authenticate before
                  submitting resume text.
                </AlertDescription>
              </Alert>
            ) : null}

            <div className="rounded-[1.6rem] border border-blue-100 bg-blue-50/60 p-4 text-sm leading-7 text-slate-600">
              Copy the text from your existing resume and paste it here. No section-by-section
              typing is required.
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-900" htmlFor="manual-resume-text">
                Resume contents
              </label>
              <div className="relative">
                <ClipboardPaste className="pointer-events-none absolute left-4 top-4 size-5 text-slate-400" />
                <Textarea
                  id="manual-resume-text"
                  className="min-h-[26rem] rounded-[1.5rem] border-slate-200 bg-white pl-12 pr-4 pt-4 text-base leading-7 shadow-sm"
                  placeholder="Paste your resume here. Include your summary, experience, education, projects, certifications, and skills."
                  value={formData.resumeText}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      resumeText: event.target.value,
                    }))
                  }
                />
              </div>
              <p className="text-sm text-slate-500">
                Plain pasted text is enough. You can clean formatting later from the home page
                flow.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button asChild className="rounded-xl" type="button" variant="outline">
                <Link to={APP_ROUTES.onboard}>Back</Link>
              </Button>

              <Button
                className="rounded-xl px-6"
                disabled={!formData.resumeText.trim() || isSubmitting || !isAuthenticated}
                onClick={() => void handleSubmit()}
                type="button"
              >
                {isSubmitting ? 'Saving profile…' : 'Continue to home'}
                <ArrowRight data-icon="inline-end" />
              </Button>
            </div>

            {isSubmitting ? (
              <LoadingState className="justify-start" label="Submitting profile to the backend" />
            ) : null}

            {error ? (
              <Alert variant="destructive">
                <AlertTitle>Could not save profile</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <OnboardingManualPreview data={formData} />

      <Dialog
        description="Your applicant profile was created from the pasted resume text."
        footer={<Button onClick={() => navigate(APP_ROUTES.dashboard)}>Open dashboard</Button>}
        onClose={() => setIsSuccessOpen(false)}
        open={isSuccessOpen}
        title="Profile saved"
      >
        <p className="text-sm leading-7 text-slate-600">
          The frontend sent your resume text to `/users/me/applicant-profile/manual` and refreshed
          the authenticated user state.
        </p>
      </Dialog>
    </div>
  )
}
