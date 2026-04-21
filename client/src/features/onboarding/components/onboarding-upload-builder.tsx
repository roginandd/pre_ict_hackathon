import { useRef, useState } from 'react'
import { FileText, UploadCloud } from 'lucide-react'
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
import { LoadingState } from '@/components/ui/loading-state'
import { useAuth } from '@/features/auth/auth-context'
import type { ApplicantProfile } from '@/features/auth/types'
import { OnboardingProfilePreviewDialog } from '@/features/onboarding/components/onboarding-profile-preview-dialog'
import { extractApiData, getApiErrorMessage } from '@/lib/axios'
import { APP_ROUTES } from '@/lib/constants'
import { apiClient } from '@/lib/axios'

const ACCEPTED_FILE_TYPES = ['application/pdf']

function formatFileSize(size: number) {
  if (size < 1024 * 1024) {
    return `${Math.round(size / 1024)} KB`
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

export function OnboardingUploadBuilder() {
  const { isAuthenticated, refreshUser } = useAuth()
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [previewError, setPreviewError] = useState('')
  const [previewProfile, setPreviewProfile] = useState<ApplicantProfile | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState('')

  const setResumeFile = (file: File | null) => {
    if (!file) {
      setSelectedFile(null)
      setError('')
      return
    }

    if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
      setError('Upload a PDF resume only.')
      return
    }

    setSelectedFile(file)
    setError('')
  }

  const handlePreview = async () => {
    if (!selectedFile) {
      setError('Choose a PDF resume first.')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const uploadForm = new FormData()
      uploadForm.append('resume', selectedFile)

      const uploadResponse = await apiClient.post('/resume/upload', uploadForm, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      const resumeUrl = extractApiData<{ resumeUrl: string }>(uploadResponse.data)?.resumeUrl

      if (!resumeUrl) {
        throw new Error('Could not upload the resume for preview.')
      }

      const previewResponse = await apiClient.post('/resume/extract-profile', {
        resumeUrl,
        useAiCertNormalization: true,
      })
      const extractedProfile =
        extractApiData<{ candidateProfile: ApplicantProfile }>(previewResponse.data)?.candidateProfile ?? null

      if (!extractedProfile) {
        throw new Error('Could not generate a profile preview.')
      }

      setPreviewProfile(extractedProfile)
      setPreviewError('')
      setIsPreviewOpen(true)
    } catch (submitError) {
      setError(getApiErrorMessage(submitError))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSaveProfile = async (profile: ApplicantProfile) => {
    setIsSubmitting(true)
    setPreviewError('')

    try {
      await apiClient.put('/users/me/applicant-profile', profile)
      await refreshUser()
      setIsPreviewOpen(false)
      navigate(APP_ROUTES.dashboard, { replace: true })
    } catch (saveError) {
      setPreviewError(getApiErrorMessage(saveError))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[minmax(0,1.15fr)_26rem] lg:items-start">
      <Card className="rounded-[1.9rem] border-slate-200 bg-white/88 shadow-[0_30px_80px_-48px_rgba(15,23,42,0.18)] backdrop-blur-xl">
        <CardHeader className="gap-4 px-6 pt-8 md:px-8 md:pt-10">
          <Badge
            className="w-fit rounded-full border-transparent bg-primary/8 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary"
            variant="secondary"
          >
            Upload resume
          </Badge>
          <CardTitle className="text-4xl font-black tracking-[-0.05em] text-slate-950">
            Drop your resume here
          </CardTitle>
          <CardDescription className="max-w-2xl text-base leading-7 text-slate-600">
            Drag a PDF file into the dropzone and let the backend extract your applicant profile
            using the real onboarding DTO flow.
          </CardDescription>
        </CardHeader>

        <CardContent className="px-6 pb-8 md:px-8 md:pb-10">
          {!isAuthenticated ? (
            <Alert className="mb-6" variant="destructive">
              <AlertTitle>Sign in first</AlertTitle>
              <AlertDescription>
                Resume onboarding writes to protected profile state. Authenticate with Google before
                uploading.
              </AlertDescription>
            </Alert>
          ) : null}

          <input
            ref={inputRef}
            accept=".pdf,application/pdf"
            className="sr-only"
            onChange={(event) => setResumeFile(event.target.files?.[0] ?? null)}
            type="file"
          />

          <button
            className={`flex min-h-[22rem] w-full flex-col items-center justify-center rounded-[1.75rem] border border-dashed px-8 py-12 text-center transition ${
              isDragging
                ? 'border-primary bg-primary/6 shadow-[0_20px_60px_-36px_rgba(37,99,235,0.28)]'
                : 'border-slate-300 bg-slate-50/70 hover:border-primary/45 hover:bg-primary/4'
            }`}
            onClick={() => inputRef.current?.click()}
            onDragEnter={(event) => {
              event.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={(event) => {
              event.preventDefault()
              setIsDragging(false)
            }}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              setIsDragging(false)
              setResumeFile(event.dataTransfer.files?.[0] ?? null)
            }}
            type="button"
          >
            <div className="mb-5 rounded-[1.4rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <UploadCloud className="size-9 text-primary" />
            </div>

            <p className="text-2xl font-semibold tracking-[-0.04em] text-slate-950">
              Drag and drop your file
            </p>
            <p className="mt-3 max-w-lg text-base leading-7 text-slate-500">
              Or click to browse. Accepted format: PDF.
            </p>

            {selectedFile ? (
              <div className="mt-8 flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                <div className="rounded-xl bg-primary/8 p-3">
                  <FileText className="size-5 text-primary" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-slate-950">{selectedFile.name}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-400">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
              </div>
            ) : null}

            {error ? (
              <p className="mt-6 rounded-full bg-rose-50 px-4 py-2 text-sm font-medium text-rose-600">
                {error}
              </p>
            ) : null}
          </button>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <Button asChild className="rounded-xl" variant="outline">
              <Link to={APP_ROUTES.onboard}>Back to options</Link>
            </Button>

            <Button
              className="rounded-xl px-6"
              disabled={!selectedFile || isSubmitting || !isAuthenticated}
              onClick={() => void handlePreview()}
              type="button"
            >
              {isSubmitting ? 'Preparing preview…' : 'Preview profile'}
            </Button>
          </div>

          {isSubmitting ? (
            <LoadingState className="mt-6 justify-start" label="Preparing profile preview" />
          ) : null}

          {error ? (
            <Alert className="mt-6" variant="destructive">
              <AlertTitle>Upload failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
        </CardContent>
      </Card>

      <Card className="rounded-[1.8rem] border-slate-200/80 bg-white/90 shadow-[0_24px_70px_-44px_rgba(15,23,42,0.18)]">
        <CardHeader className="gap-3 px-6 pt-8">
          <CardTitle className="text-2xl font-bold tracking-[-0.04em] text-slate-950">
            Upload guide
          </CardTitle>
          <CardDescription className="text-base leading-7 text-slate-600">
            Keep the source file clean so parsing has fewer errors.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 px-6 pb-8 text-sm leading-7 text-slate-600">
          <div className="rounded-2xl bg-slate-50 px-4 py-3">
            Use a resume with selectable text, not a screenshot.
          </div>
          <div className="rounded-2xl bg-slate-50 px-4 py-3">
            Keep section headings clear: experience, education, skills, projects.
          </div>
          <div className="rounded-2xl bg-slate-50 px-4 py-3">
            If parsing misses details, you can still switch to manual mode after upload.
          </div>
        </CardContent>
      </Card>

      <OnboardingProfilePreviewDialog
        error={previewError}
        isSaving={isSubmitting}
        onClose={() => setIsPreviewOpen(false)}
        onSave={handleSaveProfile}
        open={isPreviewOpen}
        profile={previewProfile}
        sourceLabel="your uploaded PDF"
      />
    </div>
  )
}
