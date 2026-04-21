import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Bookmark,
  BriefcaseBusiness,
  CircleAlert,
  CircleCheckBig,
  Clock3,
  GraduationCap,
  Layers3,
  MapPin,
  ShieldCheck,
  Sparkles,
  SquareTerminal,
  Upload,
  WalletCards,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { AuthenticatedNavbar } from '@/components/shared/authenticated-navbar'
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
import { Input } from '@/components/ui/input'
import { LoadingState } from '@/components/ui/loading-state'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/features/auth/auth-context'
import { apiClient, extractApiData, getApiErrorMessage } from '@/lib/axios'
import { APP_ROUTES } from '@/lib/constants'
import { formatDate, formatNumber } from '@/lib/utils'

interface JobPosting {
  id: string
  jobPostingId?: string
  companyName: string
  title: string
  description: string
  requiredSkills: string[]
  roleLevel: string
  industry: string
  location?: string
  jobType?: string
  workMode?: string
  salaryMin?: number
  salaryMax?: number
  salaryCurrency?: string
  responsibilities?: string[]
  requirements?: string[]
  createdAt: string
  matchScore?: number
  missingSkills?: string[]
}

interface JobApplication {
  id: string
  status: string
  appliedAt: string
  updatedAt: string
  jobPostingId: string
  job?: {
    title: string
    companyName: string
  }
  agentEvaluation?: {
    overallScore: number
    fitSummary: string
    strengths: string[]
    weaknesses: string[]
    suggestions?: string[]
    focusAreas?: string[]
    recommendedJobs?: Array<{
      jobId: string
      title: string
      company: string
      reason: string
    }>
  }
}

interface EvaluationResult {
  application: JobApplication
  evaluation?: JobApplication['agentEvaluation']
}

interface DashboardOpportunity extends JobPosting {
  experienceLabel: string
  matchLabel: string
  qualifications: string[]
  scheduleLabel: string
  tone: string
}

const tonePalette = [
  'from-slate-950 via-blue-700 to-cyan-400',
  'from-blue-950 via-sky-700 to-cyan-300',
  'from-slate-900 via-indigo-700 to-blue-300',
  'from-cyan-700 via-blue-600 to-indigo-500',
]

export function DashboardPage() {
  const { isAuthenticated, isReady, user } = useAuth()
  const navigate = useNavigate()
  const [jobs, setJobs] = useState<JobPosting[]>([])
  const [savedJobIds, setSavedJobIds] = useState<string[]>([])
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [selectedOpportunity, setSelectedOpportunity] = useState<DashboardOpportunity | null>(null)
  const [applyOpportunity, setApplyOpportunity] = useState<DashboardOpportunity | null>(null)
  const [coverNote, setCoverNote] = useState('')
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [applyResult, setApplyResult] = useState<EvaluationResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSavingJobId, setIsSavingJobId] = useState<string | null>(null)
  const [isApplying, setIsApplying] = useState(false)

  const userTechnicalSkills =
    ((user?.applicantProfile as { skills?: { technical?: Array<{ name: string }> } } | undefined)?.skills?.technical ?? []).map(
      (skill) => skill.name,
    )

  useEffect(() => {
    if (!isReady) {
      return
    }

    if (!isAuthenticated) {
      navigate(APP_ROUTES.login, { replace: true })
      return
    }

    void loadDashboard()
  }, [isAuthenticated, isReady, navigate])

  const loadDashboard = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const [jobsResponse, savedResponse, applicationsResponse] = await Promise.all([
        apiClient.get('/jobs/matches'),
        apiClient.get('/jobs/saved'),
        apiClient.get('/applications'),
      ])

      const matchesData = extractApiData<{ matches: (JobPosting & { matchScore?: number; jobPostingId?: string })[] }>(
        jobsResponse.data,
      )
      setJobs(
        (matchesData?.matches ?? []).map((job) => ({
          ...job,
          id: job.id || job.jobPostingId || '',
        })),
      )
      setSavedJobIds(
        (extractApiData<{ jobs: JobPosting[] }>(savedResponse.data)?.jobs ?? []).map((job) => job.id),
      )
      setApplications(
        extractApiData<{ applications: JobApplication[] }>(applicationsResponse.data)?.applications ?? [],
      )
    } catch (loadError) {
      setError(getApiErrorMessage(loadError))
    } finally {
      setIsLoading(false)
    }
  }

  const opportunities = useMemo<DashboardOpportunity[]>(
    () =>
      jobs.map((job, index) => {
        const hasApplied = applications.some((application) => application.jobPostingId === job.id)
        const matchScore = typeof job.matchScore === 'number' ? job.matchScore : deriveMatchScore(job, userTechnicalSkills)

        return {
          ...job,
          experienceLabel: job.roleLevel ? `${job.roleLevel} level` : 'Open level',
          matchLabel: `${matchScore}%`,
          qualifications: job.requirements ?? [],
          scheduleLabel: job.workMode || job.jobType || 'Full-time',
          tone: tonePalette[index % tonePalette.length] ?? 'from-slate-950 via-blue-700 to-cyan-400',
          description: hasApplied ? `${job.description} You already have an application in progress for this role.` : job.description,
        }
      }),
    [applications, jobs, userTechnicalSkills],
  )

  const stats = useMemo(
    () => [
      { label: 'Applied', tone: 'text-blue-600', value: formatNumber(applications.length) },
      { label: 'Saved', tone: 'text-cyan-600', value: formatNumber(savedJobIds.length) },
      {
        label: 'Offers',
        tone: 'text-emerald-600',
        value: formatNumber(applications.filter((application) => application.status === 'Accepted').length),
      },
    ],
    [applications, savedJobIds.length],
  )

  const featuredApplications = useMemo(
    () =>
      [...applications]
        .sort((left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime())
        .slice(0, 6),
    [applications],
  )

  const handleToggleSave = async (jobId: string, isSaved: boolean) => {
    setIsSavingJobId(jobId)
    setError(null)

    try {
      if (isSaved) {
        await apiClient.delete(`/jobs/${jobId}/save`)
        setSavedJobIds((current) => current.filter((id) => id !== jobId))
      } else {
        await apiClient.post(`/jobs/${jobId}/save`)
        setSavedJobIds((current) => [...current, jobId])
      }
    } catch (saveError) {
      setError(getApiErrorMessage(saveError))
    } finally {
      setIsSavingJobId(null)
    }
  }

  const handleApply = async () => {
    if (!applyOpportunity) {
      return
    }

    setIsApplying(true)
    setError(null)

    try {
      let resumeUrl: string | undefined
      let resumeSource: 'profile' | 'uploaded' = 'profile'

      if (resumeFile) {
        const form = new FormData()
        form.append('resume', resumeFile)

        const uploadResponse = await apiClient.post('/resume/upload', form, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        })

        resumeUrl = extractApiData<{ resumeUrl: string }>(uploadResponse.data)?.resumeUrl
        resumeSource = 'uploaded'
      }

      const applyResponse = await apiClient.post('/applications/apply-and-evaluate', {
        coverNote: coverNote.trim() || undefined,
        jobPostingId: applyOpportunity.jobPostingId || applyOpportunity.id,
        resumeSource,
        resumeUrl,
      })

      const result = extractApiData<{ application: JobApplication; evaluation?: EvaluationResult['evaluation'] }>(
        applyResponse.data,
      )

      if (result) {
        const applicationWithEvaluation = {
          ...result.application,
          agentEvaluation: result.evaluation ?? result.application.agentEvaluation,
          job: result.application.job ?? {
            title: applyOpportunity.title,
            companyName: applyOpportunity.companyName,
          },
        }

        setApplyResult({
          application: applicationWithEvaluation,
          evaluation: result.evaluation,
        })
        setApplyOpportunity(null)
        setApplications((current) => [
          applicationWithEvaluation,
          ...current.filter((item) => item.id !== applicationWithEvaluation.id),
        ])
      }

      setCoverNote('')
      setResumeFile(null)
    } catch (applyError) {
      setError(getApiErrorMessage(applyError))
    } finally {
      setIsApplying(false)
    }
  }

  if (!isReady || isLoading) {
    return <LoadingState className="page-loader" label="Loading dashboard data" />
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8fbff_0%,#eef4ff_45%,#f7faff_100%)]">
      <AuthenticatedNavbar />

      <main className="relative overflow-x-hidden px-6 pb-8 pt-2 md:px-8 lg:px-10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_top,#dce8ff_0%,rgba(220,232,255,0.35)_42%,transparent_76%)]" />
        <div className="pointer-events-none absolute -left-48 top-40 h-80 w-80 rounded-full bg-blue-100/50 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 -right-40 h-72 w-72 rounded-full bg-cyan-100/50 blur-3xl" />

        <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-8">
          <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-end">
            <div className="space-y-4">
              <Badge
                className="rounded-full border border-blue-200 bg-white/80 px-4 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-blue-700"
                variant="outline"
              >
                Profile activated
              </Badge>
              <div className="space-y-3">
                <h1 className="max-w-3xl text-5xl font-black tracking-[-0.06em] text-slate-950 md:text-6xl">
                  Welcome back. Your live matches now come from the backend.
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-slate-600">
                  Signed in as {user?.displayName || user?.email}. The dashboard keeps the original
                  opportunity-first layout, but job cards, saved jobs, and application status are all
                  loaded from `/jobs/matches`, `/jobs/saved`, and `/applications`.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {stats.map((stat) => (
                <Card
                  key={stat.label}
                  className="min-w-0 rounded-[1.6rem] border-white/70 bg-white/90 shadow-[0_20px_50px_-38px_rgba(15,23,42,0.25)] backdrop-blur"
                >
                  <CardContent className="space-y-2 p-5">
                    <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                    <p className={`text-4xl font-black tracking-[-0.05em] ${stat.tone}`}>
                      {stat.value}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {error ? (
            <Alert variant="destructive">
              <AlertTitle>Dashboard request failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <section className="grid gap-6 lg:grid-cols-2">
            {opportunities.length ? opportunities.map((opportunity) => {
              const isSaved = savedJobIds.includes(opportunity.id)
              const matchingApplication = applications.find((application) => application.jobPostingId === opportunity.id)
              const hasApplied = Boolean(matchingApplication)

              return (
                <Card
                  key={opportunity.id}
                  className="rounded-[1.9rem] border-white/70 bg-white/92 shadow-[0_24px_70px_-44px_rgba(37,99,235,0.24)] backdrop-blur"
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col gap-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 items-start gap-4">
                          <div
                            className={`flex size-16 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br ${opportunity.tone} text-lg font-black tracking-[-0.04em] text-white shadow-lg shadow-slate-950/10`}
                          >
                            {opportunity.companyName.slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0 space-y-1">
                            <h2 className="text-3xl font-bold tracking-[-0.05em] text-slate-950">
                              {opportunity.title}
                            </h2>
                            <p className="text-lg text-slate-500">
                              {opportunity.companyName} • {opportunity.location || opportunity.industry}
                            </p>
                          </div>
                        </div>

                        <Badge className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-700">
                          <Sparkles className="mr-1 size-3.5" />
                          {opportunity.matchLabel} Match
                        </Badge>
                      </div>

                      <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-500">
                        <JobMeta icon={Clock3} text={opportunity.scheduleLabel} />
                        <JobMeta icon={BriefcaseBusiness} text={opportunity.experienceLabel} />
                        <JobMeta icon={MapPin} text={opportunity.location || 'Location not specified'} />
                      </div>

                      <p className="text-sm leading-7 text-slate-600">{opportunity.description}</p>

                      <div className="flex flex-wrap gap-2">
                        {opportunity.requiredSkills.slice(0, 6).map((skill) => (
                          <Badge
                            key={`${opportunity.id}-${skill}`}
                            className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700"
                            variant="outline"
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-3 pt-1">
                        <Button
                          className="h-12 flex-1 rounded-2xl border border-blue-200 bg-white text-base font-semibold text-blue-700 hover:bg-blue-50"
                          onClick={() => setSelectedOpportunity(opportunity)}
                          variant="outline"
                        >
                          View Details
                        </Button>
                        {hasApplied && matchingApplication ? (
                          <Button
                            className="h-12 flex-1 rounded-2xl text-base font-semibold shadow-[0_14px_24px_-16px_rgba(37,99,235,0.8)]"
                            onClick={() =>
                              navigate(
                                `${APP_ROUTES.mockInterview}?jobId=${encodeURIComponent(
                                  matchingApplication.jobPostingId,
                                )}&applicationId=${encodeURIComponent(matchingApplication.id)}`,
                              )
                            }
                          >
                            Proceed to interview
                          </Button>
                        ) : (
                          <Button
                            className="h-12 flex-1 rounded-2xl text-base font-semibold shadow-[0_14px_24px_-16px_rgba(37,99,235,0.8)]"
                            onClick={() => setApplyOpportunity(opportunity)}
                          >
                            Apply Job
                          </Button>
                        )}
                        <Button
                          className="h-12 rounded-2xl border border-blue-200 bg-white px-5 text-base font-semibold text-blue-700 hover:bg-blue-50"
                          disabled={isSavingJobId === opportunity.id}
                          onClick={() => void handleToggleSave(opportunity.id, isSaved)}
                          variant="outline"
                        >
                          <Bookmark data-icon="inline-start" />
                          {isSavingJobId === opportunity.id ? 'Saving…' : isSaved ? 'Saved' : 'Save'}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            }) : (
              <Card className="rounded-[1.9rem] border-white/70 bg-white/92 shadow-[0_24px_70px_-44px_rgba(37,99,235,0.24)] backdrop-blur lg:col-span-2">
                <CardContent className="p-8">
                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold tracking-[-0.04em] text-slate-950">No matches available yet</h2>
                    <p className="text-sm leading-7 text-slate-600">
                      The dashboard renders the authenticated response from `/jobs/matches`. Complete or update your
                      applicant profile to generate matched job cards.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </section>

          <section className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
            <Card className="overflow-hidden rounded-[2rem] border-transparent bg-linear-to-br from-blue-700 via-blue-600 to-blue-500 text-white shadow-[0_28px_80px_-36px_rgba(37,99,235,0.55)]">
              <CardContent className="flex h-full flex-col justify-between gap-8 p-8 md:p-10">
                <div className="space-y-4">
                  <Badge className="w-fit rounded-full bg-white/16 px-4 py-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-white">
                    Personalized prep
                  </Badge>
                  <div className="space-y-3">
                    <h2 className="max-w-xl text-4xl font-black tracking-[-0.05em]">
                      Move from role discovery into interview execution.
                    </h2>
                    <p className="max-w-2xl text-base leading-8 text-blue-50/90">
                      Your live application state is ready. Open the interview workspace to run the
                      intro, technical, and job-fit loops directly against the backend voice-chat and
                      final hiring decision flow.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    className="h-12 rounded-2xl bg-white px-6 text-base font-semibold text-blue-700 hover:bg-blue-50"
                    onClick={() => navigate(APP_ROUTES.mockInterview)}
                  >
                    Open Interview Workspace
                    <ArrowRight data-icon="inline-end" />
                  </Button>
                  <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white/90">
                    <Layers3 className="size-4" />
                    {formatNumber(applications.length)} application records synced
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-[2rem] border-white/70 bg-linear-to-br from-sky-400 via-blue-400 to-blue-500 text-white shadow-[0_28px_80px_-36px_rgba(14,116,244,0.45)]">
              <CardHeader className="space-y-3 p-8 pb-4">
                <CardTitle className="text-4xl font-black tracking-[-0.05em]">Recent Activity</CardTitle>
                <CardDescription className="text-base leading-7 text-blue-50/90">
                  Latest backend application records
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 p-8 pt-2">
                {featuredApplications.length ? (
                  featuredApplications.map((application) => (
                    <div
                      key={application.id}
                      className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-white">{application.job?.title || application.jobPostingId}</p>
                          <p className="mt-1 text-xs text-blue-50/80">
                            {application.job?.companyName || 'Backend application record'}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Badge className="bg-white text-blue-700">{application.status}</Badge>
                          <span className="text-xs font-semibold text-white/90">
                            AI: {application.agentEvaluation?.overallScore ?? '--'}/100
                          </span>
                        </div>
                      </div>
                      <p className="mt-3 text-xs leading-6 text-blue-50/80">
                        {application.agentEvaluation?.fitSummary || 'AI feedback will appear here after evaluation.'}
                      </p>
                      <div className="mt-3">
                        <Button
                          className="h-10 rounded-xl bg-white text-sm font-semibold text-blue-700 hover:bg-blue-50"
                          onClick={() =>
                            navigate(
                              `${APP_ROUTES.mockInterview}?jobId=${encodeURIComponent(
                                application.jobPostingId,
                              )}&applicationId=${encodeURIComponent(application.id)}`,
                            )
                          }
                        >
                          Proceed to interview
                          <ArrowRight data-icon="inline-end" />
                        </Button>
                      </div>
                      <p className="mt-3 text-xs text-blue-50/80">
                        Updated {formatDate(application.updatedAt)}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-4 text-sm text-blue-50/90">
                    No applications yet. Apply to a role above to populate your backend timeline.
                  </div>
                )}
              </CardContent>
            </Card>
          </section>
        </div>
      </main>

      <Dialog
        className="max-h-[min(90vh,860px)] w-[min(100%,860px)] overflow-hidden"
        description={selectedOpportunity?.description}
        footer={
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-end">
            <Button onClick={() => setSelectedOpportunity(null)} variant="outline">
              Close
            </Button>
            <Button
              onClick={() => {
                if (!selectedOpportunity) {
                  return
                }

                setApplyOpportunity(selectedOpportunity)
                setSelectedOpportunity(null)
              }}
            >
              Apply Job
            </Button>
          </div>
        }
        onClose={() => setSelectedOpportunity(null)}
        open={selectedOpportunity !== null}
        title={selectedOpportunity?.title ?? 'Job details'}
      >
        {selectedOpportunity ? <JobDetails opportunity={selectedOpportunity} /> : null}
      </Dialog>

      <Dialog
        className="max-h-[96vh] w-[min(96vw,880px)] overflow-hidden p-0 sm:p-6"
        description={
          applyOpportunity
            ? `Submit to ${applyOpportunity.companyName} using the backend resume upload and application evaluation flow.`
            : undefined
        }
        footer={
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-end">
            <Button onClick={() => setApplyOpportunity(null)} variant="outline">
              Close
            </Button>
            <Button disabled={isApplying} onClick={() => void handleApply()}>
              {isApplying ? 'Submitting…' : 'Submit application'}
            </Button>
          </div>
        }
        onClose={() => setApplyOpportunity(null)}
        open={applyOpportunity !== null}
        title={applyOpportunity?.title ? `${applyOpportunity.title} Application` : 'Application'}
      >
        <div className="space-y-6">
          <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
            <div className="rounded-[1.7rem] border border-blue-100 bg-linear-to-br from-blue-600 to-blue-500 p-5 text-white shadow-[0_24px_44px_-30px_rgba(37,99,235,0.75)] lg:sticky lg:top-0">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-blue-100">Resume Source</p>
              <div className="mt-4 flex items-end gap-2">
                <span className="text-2xl font-black tracking-[-0.08em] sm:text-4xl">
                  {resumeFile ? 'PDF' : 'Profile'}
                </span>
              </div>
              <Badge className="mt-4 rounded-full bg-white/14 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-white">
                {resumeFile ? 'Uploaded resume' : 'Saved profile'}
              </Badge>
            </div>

            <div className="rounded-[1.7rem] border border-slate-200 bg-white p-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <CircleCheckBig className="size-5" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold tracking-[-0.03em] text-slate-950">
                    The backend will evaluate this application live.
                  </h3>
                  <p className="text-sm leading-7 text-slate-600">
                    Leave the resume field empty to use your saved profile. Attach a PDF to upload
                    first, then the client will call `/resume/upload` followed by
                    `/applications/apply-and-evaluate`.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <section className="space-y-3">
            <SectionHeading icon={Sparkles} title="Cover Note" />
            <Textarea
              className="min-h-40 rounded-[1.4rem] border-slate-200 bg-white p-5"
              placeholder="Add a short note for this role."
              value={coverNote}
              onChange={(event) => setCoverNote(event.target.value)}
            />
          </section>

          <section className="space-y-3">
            <SectionHeading icon={Upload} title="Optional PDF Resume" />
            <Input
              accept=".pdf,application/pdf"
              className="h-14 rounded-[1.2rem]"
              onChange={(event) => setResumeFile(event.target.files?.[0] ?? null)}
              type="file"
            />
            {resumeFile ? (
              <div className="rounded-[1.4rem] border border-slate-200 bg-white p-4 text-sm text-slate-600">
                Selected file: {resumeFile.name}
              </div>
            ) : null}
          </section>

          {isApplying ? (
            <LoadingState className="justify-start" label="Uploading and evaluating application" />
          ) : null}
        </div>
      </Dialog>

      <Dialog
        description="This result came back from `/applications/apply-and-evaluate`."
        footer={<Button onClick={() => setApplyResult(null)}>Close</Button>}
        onClose={() => setApplyResult(null)}
        open={applyResult !== null}
        title="Application submitted"
      >
        {applyResult ? (
          <ResumeScreeningResult
            application={applyResult.application}
            evaluation={applyResult.evaluation}
            status={applyResult.application.status}
          />
        ) : null}
      </Dialog>
    </div>
  )
}

function deriveMatchScore(job: JobPosting, userSkills: string[]) {
  if (!job.requiredSkills.length || !userSkills.length) {
    return 86
  }

  const required = job.requiredSkills.map((skill) => skill.toLowerCase())
  const matches = required.filter((skill) =>
    userSkills.some((userSkill) => userSkill.toLowerCase().includes(skill) || skill.includes(userSkill.toLowerCase())),
  )

  return Math.max(82, Math.min(98, Math.round((matches.length / required.length) * 100)))
}

function JobMeta({ icon: Icon, text }: { icon: typeof WalletCards; text: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="size-4" />
      <span>{text}</span>
    </div>
  )
}

function ResumeScreeningResult({
  application,
  evaluation,
  status,
}: {
  application: JobApplication
  evaluation?: JobApplication['agentEvaluation']
  status: string
}) {
  const navigate = useNavigate()
  const score = evaluation?.overallScore ?? 0
  const passed = status === 'Accepted' || status === 'Under Review'

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-[220px_minmax(0,1fr)]">
        <div className="rounded-[1.7rem] border border-blue-100 bg-linear-to-br from-blue-600 to-blue-500 p-5 text-white shadow-[0_24px_44px_-30px_rgba(37,99,235,0.75)]">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-blue-100">Evaluation Score</p>
          <div className="mt-4 flex items-end gap-2">
            <span className="text-6xl font-black tracking-[-0.08em]">{score}</span>
            <span className="pb-2 text-lg font-semibold text-blue-100">/ 100</span>
          </div>
          <Badge className="mt-4 rounded-full bg-white/14 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-white">
            {status}
          </Badge>
        </div>

        <div className="rounded-[1.7rem] border border-slate-200 bg-white p-5">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl ${
                passed ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
              }`}
            >
              {passed ? <CircleCheckBig className="size-5" /> : <CircleAlert className="size-5" />}
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold tracking-[-0.03em] text-slate-950">
                {passed ? 'The application moved forward.' : 'The application needs improvement.'}
              </h3>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                {application.job?.title || application.jobPostingId}
              </p>
              <p className="text-sm leading-7 text-slate-600">
                {evaluation?.fitSummary || 'The backend returned an application status without an AI summary.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {evaluation?.strengths?.length ? (
        <section className="space-y-3">
          <SectionHeading icon={Sparkles} title="Strengths" />
          <DetailList items={evaluation.strengths} />
        </section>
      ) : null}

      {evaluation?.weaknesses?.length ? (
        <section className="space-y-3">
          <SectionHeading icon={GraduationCap} title="Improve Before Next Round" />
          <DetailList items={evaluation.weaknesses} />
        </section>
      ) : null}

      {evaluation?.suggestions?.length ? (
        <section className="space-y-3">
          <SectionHeading icon={ArrowRight} title="Suggestions" />
          <DetailList items={evaluation.suggestions} />
        </section>
      ) : null}

      {evaluation?.focusAreas?.length ? (
        <section className="space-y-3">
          <SectionHeading icon={Layers3} title="Focus Areas" />
          <DetailList items={evaluation.focusAreas} />
        </section>
      ) : null}

      {evaluation?.recommendedJobs?.length ? (
        <section className="space-y-3">
          <SectionHeading icon={BriefcaseBusiness} title="Recommended Jobs" />
          <RecommendedJobsList items={evaluation.recommendedJobs} />
        </section>
      ) : null}

      <div className="rounded-[1.4rem] border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-950">Need a guided improvement plan?</p>
            <p className="text-sm text-slate-600">
              Open the roadmap page to generate a job-based roadmap for this application.
            </p>
          </div>
          <Button onClick={() => navigate(APP_ROUTES.roadmap)}>
            Open roadmap
            <ArrowRight data-icon="inline-end" />
          </Button>
        </div>
      </div>
    </div>
  )
}

function JobDetails({ opportunity }: { opportunity: DashboardOpportunity }) {
  return (
    <div className="dashboard-job-details space-y-6">
      <div className="rounded-[1.6rem] border border-blue-100 bg-blue-50/70 p-5">
        <div className="flex flex-wrap items-center gap-3">
          <Badge className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-slate-700">
            {opportunity.companyName}
          </Badge>
          <Badge className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-slate-700">
            {opportunity.scheduleLabel}
          </Badge>
          <Badge className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-slate-700">
            {opportunity.location || 'Flexible'}
          </Badge>
        </div>
      </div>

      <section className="space-y-3">
        <SectionHeading icon={BriefcaseBusiness} title="Job Title" />
        <div className="rounded-[1.4rem] border border-slate-200 bg-white px-5 py-4 text-base font-semibold text-slate-900">
          {opportunity.title}
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeading icon={SquareTerminal} title="Required Skills" />
        <SkillGroup label="Technical" skills={opportunity.requiredSkills} />
      </section>

      {opportunity.responsibilities?.length ? (
        <section className="space-y-3">
          <SectionHeading icon={Layers3} title="Responsibilities" />
          <DetailList items={opportunity.responsibilities} />
        </section>
      ) : null}

      {opportunity.qualifications.length ? (
        <section className="space-y-3">
          <SectionHeading icon={GraduationCap} title="Qualifications" />
          <DetailList items={opportunity.qualifications} />
        </section>
      ) : null}
    </div>
  )
}

function SectionHeading({ icon: Icon, title }: { icon: typeof BriefcaseBusiness; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
        <Icon className="size-4.5" />
      </div>
      <h3 className="text-lg font-bold tracking-[-0.03em] text-slate-950">{title}</h3>
    </div>
  )
}

function SkillGroup({
  emptyLabel = 'Not specified',
  label,
  skills,
}: {
  emptyLabel?: string
  label: string
  skills: string[]
}) {
  return (
    <div className="rounded-[1.4rem] border border-slate-200 bg-white p-5">
      <div className="mb-3 flex items-center gap-2">
        <ShieldCheck className="size-4 text-blue-600" />
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      </div>

      {skills.length ? (
        <div className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <Badge
              key={`${label}-${skill}`}
              className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700"
              variant="outline"
            >
              {skill}
            </Badge>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">{emptyLabel}</p>
      )}
    </div>
  )
}

function DetailList({ items }: { items: string[] }) {
  return (
    <div className="rounded-[1.4rem] border border-slate-200 bg-white p-5">
      <ul className="space-y-3 text-sm leading-7 text-slate-600">
        {items.map((item) => (
          <li className="flex gap-3" key={item}>
            <span className="mt-2 size-2 shrink-0 rounded-full bg-blue-500" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function RecommendedJobsList({
  items,
}: {
  items: NonNullable<NonNullable<JobApplication['agentEvaluation']>['recommendedJobs']>
}) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div className="rounded-[1.4rem] border border-slate-200 bg-white p-5" key={item.jobId}>
          <div className="flex items-start gap-3">
            <div>
              <p className="text-base font-bold text-slate-950">{item.title}</p>
              <p className="text-sm text-slate-500">{item.company}</p>
            </div>
          </div>
          <p className="mt-3 text-sm leading-7 text-slate-600">{item.reason}</p>
        </div>
      ))}
    </div>
  )
}
