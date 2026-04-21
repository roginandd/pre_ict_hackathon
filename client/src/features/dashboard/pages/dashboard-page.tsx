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
import { LoadingState } from '@/components/ui/loading-state'
import { useAuth } from '@/features/auth/auth-context'
import { apiClient, extractApiData, getApiErrorMessage } from '@/lib/axios'
import { APP_ROUTES } from '@/lib/constants'
import { formatDate } from '@/lib/utils'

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
  const [applyResult, setApplyResult] = useState<EvaluationResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSavingJobId, setIsSavingJobId] = useState<string | null>(null)
  const [isApplying, setIsApplying] = useState(false)
  const [appliedJobsFilter, setAppliedJobsFilter] = useState<'all' | 'accepted' | 'rejected' | 'in-review'>('all')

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

  const featuredApplications = useMemo(
    () =>
      [...applications]
        .sort((left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime())
        .slice(0, 6),
    [applications],
  )

  const appliedJobsFilters = useMemo(
    () => [
      { key: 'all' as const, label: 'All', count: featuredApplications.length },
      {
        key: 'accepted' as const,
        label: 'Accepted',
        count: featuredApplications.filter((application) => application.status === 'Accepted').length,
      },
      {
        key: 'in-review' as const,
        label: 'Under Review',
        count: featuredApplications.filter((application) => application.status === 'Under Review').length,
      },
      {
        key: 'rejected' as const,
        label: 'Rejected',
        count: featuredApplications.filter((application) => application.status === 'Rejected').length,
      },
    ],
    [featuredApplications],
  )

  const visibleAppliedJobs = useMemo(() => {
    if (appliedJobsFilter === 'all') {
      return featuredApplications
    }

    if (appliedJobsFilter === 'in-review') {
      return featuredApplications.filter((application) => application.status === 'Under Review')
    }

    return featuredApplications.filter(
      (application) => application.status.toLowerCase() === appliedJobsFilter,
    )
  }, [appliedJobsFilter, featuredApplications])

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
      const applyResponse = await apiClient.post('/applications/apply-and-evaluate', {
        jobPostingId: applyOpportunity.jobPostingId || applyOpportunity.id,
        resumeSource: 'profile',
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

      <main className="relative overflow-x-hidden px-4 pb-8 pt-4 md:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_top,#dce8ff_0%,rgba(220,232,255,0.35)_42%,transparent_76%)]" />
        <div className="pointer-events-none absolute -left-48 top-40 h-80 w-80 rounded-full bg-blue-100/50 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 -right-40 h-72 w-72 rounded-full bg-cyan-100/50 blur-3xl" />

        <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-6">
          <section>
            <Card className="rounded-[1.9rem] border-white/70 bg-white/92 shadow-[0_24px_70px_-44px_rgba(37,99,235,0.24)] backdrop-blur">
              <CardContent className="p-6 md:p-8">
                <div className="flex flex-col gap-4">
                  <Badge
                    className="w-fit rounded-full border border-blue-200 bg-white/80 px-4 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-blue-700"
                    variant="outline"
                  >
                    Dashboard
                  </Badge>
                  <div className="space-y-3">
                    <h1 className="max-w-3xl text-4xl font-black tracking-[-0.06em] text-slate-950 md:text-5xl">
                      Find your next role and manage every application in one place.
                    </h1>
                    <p className="max-w-2xl text-base leading-7 text-slate-600 md:text-lg">
                      Signed in as {user?.displayName || user?.email}. Review your latest matches, apply to
                      roles, and continue interviews from a single workflow.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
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
                      Complete or update your applicant profile to generate matched job cards.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </section>

          <section className="space-y-5" id="applied-jobs">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-2">
                <Badge className="rounded-full bg-slate-950 px-4 py-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-white">
                  Applied jobs
                </Badge>
                <div className="space-y-2">
                  <h2 className="text-3xl font-black tracking-[-0.05em] text-slate-950">Track every submitted role</h2>
                  <p className="max-w-2xl text-sm leading-7 text-slate-600">
                    Review your current application status, open the interview flow, and revisit the latest AI feedback.
                  </p>
                </div>
              </div>

              <nav aria-label="Applied job filters" className="flex flex-wrap gap-2">
                {appliedJobsFilters.map((filter) => (
                  <Button
                    className="min-h-11 px-4"
                    key={filter.key}
                    onClick={() => setAppliedJobsFilter(filter.key)}
                    size="default"
                    variant={appliedJobsFilter === filter.key ? 'default' : 'outline'}
                  >
                    {filter.label}
                    <Badge className="ml-2 min-w-8 justify-center" variant={appliedJobsFilter === filter.key ? 'secondary' : 'outline'}>
                      {filter.count}
                    </Badge>
                  </Button>
                ))}
              </nav>
            </div>

            <Card className="rounded-[1.9rem] border-white/70 bg-white/92 shadow-[0_24px_70px_-44px_rgba(37,99,235,0.24)] backdrop-blur">
              <CardHeader className="p-7 pb-4">
                <CardTitle className="text-2xl font-black tracking-[-0.04em] text-slate-950">Application history</CardTitle>
                <CardDescription className="text-sm leading-7 text-slate-500">
                  Your most recent applications and interview entry points.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 p-7 pt-2">
                {visibleAppliedJobs.length ? (
                  visibleAppliedJobs.map((application) => (
                    <Card
                      key={application.id}
                      className="rounded-[1.5rem] border-slate-200 bg-slate-50/80 shadow-none"
                    >
                      <CardContent className="flex flex-col gap-4 p-5">
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                          <div className="space-y-1">
                            <p className="text-lg font-bold tracking-[-0.03em] text-slate-950">
                              {application.job?.title || 'Applied role'}
                            </p>
                            <p className="text-sm text-slate-500">
                              {application.job?.companyName || 'Company not available'}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline">{application.status}</Badge>
                            <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-50">
                              AI {application.agentEvaluation?.overallScore ?? '--'}/100
                            </Badge>
                          </div>
                        </div>

                        <p className="text-sm leading-7 text-slate-600">
                          {application.agentEvaluation?.fitSummary || 'Evaluation feedback is available after submission.'}
                        </p>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-xs font-medium text-slate-500">Updated {formatDate(application.updatedAt)}</p>
                          <div className="flex flex-wrap gap-2">
                            <Button
                              className="min-h-11 px-5 text-sm font-semibold"
                              onClick={() =>
                                navigate(
                                  `${APP_ROUTES.mockInterview}?jobId=${encodeURIComponent(
                                    application.jobPostingId,
                                  )}&applicationId=${encodeURIComponent(application.id)}`,
                                )
                              }
                              size="default"
                            >
                              Proceed to interview
                              <ArrowRight data-icon="inline-end" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <Alert>
                    <AlertTitle>No applications yet</AlertTitle>
                    <AlertDescription>Apply to a role above to start building your application history.</AlertDescription>
                  </Alert>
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
            <Button onClick={() => selectedOpportunity && setApplyOpportunity(selectedOpportunity)}>
              Apply for this role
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
            ? `Submit your application to ${applyOpportunity.companyName}.`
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
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-blue-100">Application Source</p>
              <div className="mt-4 flex items-end gap-2">
                <span className="text-2xl font-black tracking-[-0.08em] sm:text-4xl">Profile</span>
              </div>
              <Badge className="mt-4 rounded-full bg-white/14 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-white">
                Applicant profile
              </Badge>
            </div>

            <div className="rounded-[1.7rem] border border-slate-200 bg-white p-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <CircleCheckBig className="size-5" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold tracking-[-0.03em] text-slate-950">
                    This application uses your current profile.
                  </h3>
                  <p className="text-sm leading-7 text-slate-600">
                    Make sure your profile details are up to date before submitting.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {isApplying ? (
            <LoadingState className="justify-start" label="Submitting application" />
          ) : null}
        </div>
      </Dialog>

      <Dialog
        description="Your application was submitted successfully."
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
