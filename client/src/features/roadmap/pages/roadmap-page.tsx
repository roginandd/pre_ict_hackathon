import { CheckCheck, CheckCircle2, Clock3, ExternalLink, Sparkles, Target } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { AuthenticatedNavbar } from '@/components/shared/authenticated-navbar'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingState } from '@/components/ui/loading-state'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/features/auth/auth-context'
import { apiClient, extractApiData, getApiErrorMessage } from '@/lib/axios'
import { APP_ROUTES, STORAGE_KEYS } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface SkillGroups {
  certifications: string[]
  soft: string[]
  technical: string[]
}

interface WeeklyChecklistItem {
  id: string
  label: string
  notes?: string
  resourceProvider: string
  resourceTitle: string
  resourceTopic: string
  resourceType: string
  resourceUrl: string
}

interface WeeklyRoadmapWeek {
  checklistItems: WeeklyChecklistItem[]
  estimatedHours: number
  objective: string
  title: string
  weekNumber: number
}

interface AssessmentResponse {
  companyName: string
  estimatedDurationWeeks: number
  gaps: string[]
  jobId: string
  jobTitle: string
  matchScore: number
  matchedSkills: SkillGroups
  missingSkills: SkillGroups
  strengths: string[]
  summary: string
  weeks: WeeklyRoadmapWeek[]
}

interface JobPostingSummary {
  id: string
  companyName: string
  title: string
  roleLevel: string
}

interface ApplicationRecord {
  id: string
  jobPostingId: string
  status: string
}

type ChecklistStore = Record<string, string[]>

function readChecklistStore(): ChecklistStore {
  if (typeof window === 'undefined') {
    return {}
  }

  try {
    const rawValue = window.localStorage.getItem(STORAGE_KEYS.roadmapChecklist)
    if (!rawValue) {
      return {}
    }

    const parsed = JSON.parse(rawValue)
    return parsed && typeof parsed === 'object' ? (parsed as ChecklistStore) : {}
  } catch {
    return {}
  }
}

function writeChecklistStore(value: ChecklistStore) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(STORAGE_KEYS.roadmapChecklist, JSON.stringify(value))
}

function buildChecklistScope(userId: string | undefined, jobId: string) {
  return `${userId || 'anonymous'}:${jobId}`
}

export function RoadmapPage() {
  const { isAuthenticated, isReady, user } = useAuth()
  const navigate = useNavigate()
  const [jobs, setJobs] = useState<JobPostingSummary[]>([])
  const [applications, setApplications] = useState<ApplicationRecord[]>([])
  const [selectedJobId, setSelectedJobId] = useState('')
  const [assessment, setAssessment] = useState<AssessmentResponse | null>(null)
  const [checkedItemIds, setCheckedItemIds] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isPageLoading, setIsPageLoading] = useState(true)
  const [isRoadmapLoading, setIsRoadmapLoading] = useState(false)

  useEffect(() => {
    if (!isReady) {
      return
    }

    if (!isAuthenticated) {
      navigate(APP_ROUTES.login, { replace: true })
      return
    }

    void loadRoadmapOptions()
  }, [isAuthenticated, isReady, navigate])

  useEffect(() => {
    if (!selectedJobId) {
      setAssessment(null)
      setCheckedItemIds([])
      return
    }

    const scope = buildChecklistScope(user?.id, selectedJobId)
    const store = readChecklistStore()
    setCheckedItemIds(store[scope] ?? [])
    void loadRoadmap(selectedJobId)
  }, [selectedJobId, user?.id])

  const loadRoadmapOptions = async () => {
    setIsPageLoading(true)
    setError(null)

    try {
      const [jobsResponse, applicationsResponse] = await Promise.all([
        apiClient.get('/voice-chat/job-postings'),
        apiClient.get('/applications'),
      ])

      const loadedJobs = extractApiData<JobPostingSummary[]>(jobsResponse.data) ?? []
      const loadedApplications =
        extractApiData<{ applications: ApplicationRecord[] }>(applicationsResponse.data)?.applications ?? []
      const appliedJobIds = new Set(loadedApplications.map((application) => application.jobPostingId))
      const appliedJobs = loadedJobs.filter((job) => appliedJobIds.has(job.id))

      setJobs(appliedJobs)
      setApplications(loadedApplications)
      setSelectedJobId((current) => current || appliedJobs[0]?.id || '')

      if (!appliedJobs.length) {
        setAssessment(null)
      }
    } catch (loadError) {
      setError(getApiErrorMessage(loadError))
      setJobs([])
      setApplications([])
      setAssessment(null)
    } finally {
      setIsPageLoading(false)
    }
  }

  const loadRoadmap = async (targetJobId: string) => {
    setIsRoadmapLoading(true)
    setError(null)

    try {
      const assessmentResponse = await apiClient.post('/jobs/assess-opportunity', {
        jobId: targetJobId,
      })
      const assessmentData = extractApiData<{ assessment: AssessmentResponse }>(assessmentResponse.data)?.assessment ?? null

      if (!assessmentData) {
        throw new Error('Roadmap assessment was empty.')
      }

      setAssessment(assessmentData)
    } catch (loadError) {
      setError(getApiErrorMessage(loadError))
      setAssessment(null)
    } finally {
      setIsRoadmapLoading(false)
    }
  }

  const toggleChecklistItem = (itemId: string) => {
    if (!selectedJobId) {
      return
    }

    const scope = buildChecklistScope(user?.id, selectedJobId)

    setCheckedItemIds((current) => {
      const next = current.includes(itemId) ? current.filter((value) => value !== itemId) : [...current, itemId]
      const store = readChecklistStore()
      writeChecklistStore({
        ...store,
        [scope]: next,
      })
      return next
    })
  }

  const selectedJob = jobs.find((job) => job.id === selectedJobId) ?? null
  const selectedApplication = applications.find((application) => application.jobPostingId === selectedJobId) ?? null
  const totalTasks = assessment?.weeks.reduce((count, week) => count + week.checklistItems.length, 0) ?? 0
  const completedTasks = checkedItemIds.length
  const completionPercent = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0
  const totalEstimatedHours = assessment?.weeks.reduce((sum, week) => sum + week.estimatedHours, 0) ?? 0
  const skillGapCount = assessment
    ? assessment.missingSkills.technical.length +
      assessment.missingSkills.soft.length +
      assessment.missingSkills.certifications.length
    : 0

  const weeklyProgress = useMemo(() => {
    if (!assessment) {
      return new Map<number, number>()
    }

    return new Map(
      assessment.weeks.map((week) => [
        week.weekNumber,
        week.checklistItems.filter((item) => checkedItemIds.includes(item.id)).length,
      ]),
    )
  }, [assessment, checkedItemIds])

  if (isPageLoading && !assessment && jobs.length === 0) {
    return <LoadingState className="page-loader" label="Building roadmap" />
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.18),_transparent_34%),linear-gradient(180deg,#f8fbff_0%,#eff6ff_48%,#f8fafc_100%)]">
      <AuthenticatedNavbar />

      <main className="px-4 pb-10 md:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 py-6">
          {error ? (
            <Alert variant="destructive">
              <AlertTitle>Roadmap request failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <Card className="overflow-hidden rounded-[2rem] border-white/80 bg-white/95 shadow-[0_28px_80px_-42px_rgba(15,23,42,0.22)]">
            <CardContent className="grid gap-6 p-6 md:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)] md:p-8">
              <div className="space-y-5">
                <div className="space-y-3">
                  <Badge className="rounded-full bg-cyan-50 px-4 py-1.5 text-[0.72rem] font-bold uppercase tracking-[0.18em] text-cyan-700">
                    Weekly roadmap
                  </Badge>
                  <h1 className="text-4xl font-black tracking-[-0.05em] text-slate-950 md:text-5xl">
                    Turn one applied job into a week-by-week learning plan.
                  </h1>
                  <p className="max-w-2xl text-sm leading-7 text-slate-600 md:text-base">
                    Pick an applied job, follow the weekly checklist, and track what you have already finished. Each
                    task links directly to the learning material it is based on.
                  </p>
                </div>

                {jobs.length ? (
                  <div className="rounded-[1.6rem] border border-slate-200 bg-slate-50/90 p-4">
                    <p className="mb-3 text-sm font-semibold text-slate-900">Applied job</p>
                    <Select onValueChange={setSelectedJobId} value={selectedJobId}>
                      <SelectTrigger className="w-full" disabled={isRoadmapLoading}>
                        <SelectValue placeholder="Select an applied job" />
                      </SelectTrigger>
                      <SelectContent>
                        {jobs.map((job) => {
                          const matchingApplication = applications.find((application) => application.jobPostingId === job.id)
                          return (
                            <SelectItem key={job.id} value={job.id}>
                              {job.title} - {job.companyName}
                              {matchingApplication ? ` - ${matchingApplication.status}` : ''}
                            </SelectItem>
                          )
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  <Alert>
                    <AlertTitle>No applied jobs yet</AlertTitle>
                    <AlertDescription>Apply to a job first, then return here to generate its roadmap.</AlertDescription>
                  </Alert>
                )}
              </div>

              <div className="rounded-[1.8rem] bg-[linear-gradient(160deg,#082f49_0%,#0369a1_55%,#22d3ee_100%)] p-6 text-white shadow-[0_28px_70px_-36px_rgba(8,47,73,0.55)]">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-100">Current selection</p>
                    <h2 className="text-2xl font-black tracking-[-0.04em]">
                      {selectedJob ? selectedJob.title : 'No job selected'}
                    </h2>
                    <p className="text-sm text-cyan-50/90">
                      {selectedJob ? `${selectedJob.companyName} • ${selectedJob.roleLevel}` : 'Select a job to begin.'}
                    </p>
                  </div>
                  <div className="flex size-14 items-center justify-center rounded-2xl bg-white/12">
                    <Sparkles className="size-6" />
                  </div>
                </div>

                <Separator className="my-5 bg-white/15" />

                <div className="grid gap-4 sm:grid-cols-2">
                  <SummaryMetric label="Application status" value={selectedApplication?.status || 'Not loaded'} />
                  <SummaryMetric
                    label="Progress"
                    value={
                      isRoadmapLoading
                        ? 'Fetching roadmap'
                        : assessment
                          ? `${completedTasks}/${totalTasks} tasks`
                          : jobs.length
                            ? 'Select a job'
                            : 'No data'
                    }
                  />
                </div>

                {assessment ? (
                  <>
                    <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/15">
                      <div className="h-full rounded-full bg-white" style={{ width: `${completionPercent}%` }} />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-cyan-50">
                      {completionPercent}% completed across {assessment.estimatedDurationWeeks} weeks
                    </p>
                  </>
                ) : null}
              </div>
            </CardContent>
          </Card>

          {isRoadmapLoading ? <RoadmapLoadingState /> : null}

          {assessment && !isRoadmapLoading ? (
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_340px]">
              <div className="space-y-6">
                <Card className="rounded-[2rem] border-white/80 bg-white/95 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.2)]">
                  <CardContent className="grid gap-6 p-6 md:grid-cols-[minmax(0,1fr)_260px] md:items-center md:p-8">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <Badge className="rounded-full bg-sky-50 px-4 py-1.5 text-[0.72rem] font-bold uppercase tracking-[0.18em] text-sky-700">
                          {assessment.companyName}
                        </Badge>
                        <Badge variant="outline">{assessment.estimatedDurationWeeks} week plan</Badge>
                      </div>
                      <h2 className="text-3xl font-black tracking-[-0.05em] text-slate-950 md:text-4xl">
                        {assessment.jobTitle}
                      </h2>
                      <p className="max-w-2xl text-sm leading-7 text-slate-600 md:text-base">{assessment.summary}</p>
                    </div>

                    <div className="rounded-[1.6rem] border border-sky-100 bg-sky-50 p-5">
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-700">Learning target</p>
                      <div className="mt-3 flex items-end gap-2">
                        <span className="text-5xl font-black tracking-[-0.08em] text-slate-950">{assessment.matchScore}</span>
                        <span className="pb-2 text-lg font-semibold text-slate-500">/100</span>
                      </div>
                      <div className="mt-4 grid gap-3 text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                          <Clock3 className="size-4 text-sky-700" />
                          <span>{totalEstimatedHours} estimated hours</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Target className="size-4 text-sky-700" />
                          <span>{skillGapCount} target gaps to improve</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCheck className="size-4 text-sky-700" />
                          <span>{completedTasks} tasks finished so far</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="rounded-[2rem] border-white/80 bg-white/95 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.2)]">
                  <CardHeader className="p-7 pb-4">
                    <CardTitle className="text-2xl font-black tracking-[-0.04em] text-slate-950">
                      Weekly checklist timeline
                    </CardTitle>
                    <CardDescription className="text-sm leading-7 text-slate-500">
                      Work through each week in order. Check items off as you complete them.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5 p-7 pt-2">
                    {assessment.weeks.map((week) => (
                      <WeekCard
                        checkedItemIds={checkedItemIds}
                        completedCount={weeklyProgress.get(week.weekNumber) ?? 0}
                        key={week.weekNumber}
                        onToggleItem={toggleChecklistItem}
                        week={week}
                      />
                    ))}
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card className="rounded-[2rem] border-white/80 bg-[linear-gradient(160deg,#0f172a_0%,#1d4ed8_100%)] text-white shadow-[0_28px_80px_-42px_rgba(29,78,216,0.5)]">
                  <CardHeader className="p-7 pb-4">
                    <CardTitle className="text-2xl font-black tracking-[-0.04em]">Progress snapshot</CardTitle>
                    <CardDescription className="text-blue-50/90">
                      A quick read of where this roadmap stands right now.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-4 p-7 pt-2">
                    <SummaryMetric label="Completed" value={`${completedTasks} tasks`} />
                    <SummaryMetric label="Remaining" value={`${Math.max(totalTasks - completedTasks, 0)} tasks`} />
                    <SummaryMetric label="Weeks mapped" value={`${assessment.weeks.length}`} />
                  </CardContent>
                </Card>

                <InsightPanel
                  emptyLabel="No strengths were returned by the assessment."
                  items={assessment.strengths}
                  title="What already helps"
                />
                <InsightPanel
                  emptyLabel="No gap summary was returned by the assessment."
                  items={assessment.gaps}
                  title="What to focus on"
                />
              </div>
            </div>
          ) : null}
        </div>
      </main>
    </div>
  )
}

function RoadmapLoadingState() {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_340px]">
      <div className="space-y-6">
        <Card className="rounded-[2rem] border-white/80 bg-white/95 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.2)]">
          <CardContent className="grid gap-6 p-6 md:grid-cols-[minmax(0,1fr)_260px] md:items-center md:p-8">
            <div className="space-y-4">
              <div className="flex gap-3">
                <Skeleton className="h-8 w-28 rounded-full" />
                <Skeleton className="h-8 w-32 rounded-full" />
              </div>
              <Skeleton className="h-12 w-3/4 rounded-2xl" />
              <Skeleton className="h-5 w-full rounded-full" />
              <Skeleton className="h-5 w-2/3 rounded-full" />
            </div>
            <div className="rounded-[1.6rem] border border-sky-100 bg-sky-50 p-5">
              <Skeleton className="h-4 w-28 rounded-full" />
              <Skeleton className="mt-4 h-14 w-24 rounded-2xl" />
              <div className="mt-4 space-y-3">
                <Skeleton className="h-4 w-full rounded-full" />
                <Skeleton className="h-4 w-4/5 rounded-full" />
                <Skeleton className="h-4 w-3/5 rounded-full" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[2rem] border-white/80 bg-white/95 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.2)]">
          <CardHeader className="p-7 pb-4">
            <CardTitle className="text-2xl font-black tracking-[-0.04em] text-slate-950">Fetching roadmap</CardTitle>
            <CardDescription className="text-sm leading-7 text-slate-500">
              Generating the weekly learning checklist for the selected job.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 p-7 pt-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <Card className="overflow-hidden rounded-[1.8rem] border-slate-200 bg-slate-50/90 shadow-none" key={index}>
                <CardContent className="grid gap-5 p-5 md:grid-cols-[110px_minmax(0,1fr)] md:p-6">
                  <div className="flex flex-col gap-3">
                    <Skeleton className="h-28 w-full rounded-[1.5rem]" />
                    <Skeleton className="h-8 w-full rounded-full" />
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="w-full space-y-3">
                        <Skeleton className="h-9 w-1/2 rounded-2xl" />
                        <Skeleton className="h-4 w-full rounded-full" />
                        <Skeleton className="h-4 w-4/5 rounded-full" />
                      </div>
                      <Skeleton className="h-8 w-20 rounded-full" />
                    </div>
                    <div className="space-y-3">
                      {Array.from({ length: 3 }).map((_, taskIndex) => (
                        <div className="rounded-[1.4rem] border border-slate-200 bg-white p-4" key={taskIndex}>
                          <div className="flex items-start gap-4">
                            <Skeleton className="h-10 w-10 rounded-full" />
                            <div className="w-full space-y-3">
                              <Skeleton className="h-5 w-3/4 rounded-full" />
                              <Skeleton className="h-4 w-full rounded-full" />
                              <Skeleton className="h-4 w-2/3 rounded-full" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="rounded-[2rem] border-white/80 bg-[linear-gradient(160deg,#0f172a_0%,#1d4ed8_100%)] text-white shadow-[0_28px_80px_-42px_rgba(29,78,216,0.5)]">
          <CardHeader className="p-7 pb-4">
            <CardTitle className="text-2xl font-black tracking-[-0.04em]">Loading progress</CardTitle>
            <CardDescription className="text-blue-50/90">
              Waiting for the weekly checklist and resource mapping to finish.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 p-7 pt-2">
            <SummaryMetric label="Status" value="Fetching roadmap" />
            <SummaryMetric label="Weeks mapped" value="Calculating" />
            <SummaryMetric label="Tasks" value="Preparing" />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function WeekCard({
  checkedItemIds,
  completedCount,
  onToggleItem,
  week,
}: {
  checkedItemIds: string[]
  completedCount: number
  onToggleItem: (itemId: string) => void
  week: WeeklyRoadmapWeek
}) {
  const totalItems = week.checklistItems.length
  const isCompleted = completedCount === totalItems

  return (
    <Card className="overflow-hidden rounded-[1.8rem] border-slate-200 bg-slate-50/90 shadow-none">
      <CardContent className="grid gap-5 p-5 md:grid-cols-[110px_minmax(0,1fr)] md:p-6">
        <div className="flex flex-col gap-3">
          <div className="rounded-[1.5rem] bg-slate-950 px-4 py-5 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-300">Week</p>
            <p className="mt-2 text-4xl font-black tracking-[-0.08em]">{week.weekNumber}</p>
          </div>
          <Badge
            className={cn(
              'justify-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.16em]',
              isCompleted ? 'bg-emerald-50 text-emerald-700' : 'bg-sky-50 text-sky-700',
            )}
          >
            {completedCount}/{totalItems} done
          </Badge>
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <h3 className="text-2xl font-black tracking-[-0.04em] text-slate-950">{week.title}</h3>
              <p className="max-w-2xl text-sm leading-7 text-slate-600">{week.objective}</p>
            </div>
            <Badge variant="outline">{week.estimatedHours} hrs</Badge>
          </div>

          <div className="space-y-3">
            {week.checklistItems.map((item) => {
              const isChecked = checkedItemIds.includes(item.id)

              return (
                <div
                  className={cn(
                    'rounded-[1.4rem] border border-slate-200 bg-white p-4 transition-colors',
                    isChecked && 'border-emerald-200 bg-emerald-50/70',
                  )}
                  key={item.id}
                >
                  <div className="flex items-start gap-4">
                    <button
                      aria-label={isChecked ? `Mark ${item.label} as incomplete` : `Mark ${item.label} as complete`}
                      className={cn(
                        'mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full border transition-colors',
                        isChecked
                          ? 'border-emerald-300 bg-emerald-500 text-white'
                          : 'border-slate-300 bg-slate-50 text-slate-500 hover:border-sky-300 hover:text-sky-700',
                      )}
                      onClick={() => onToggleItem(item.id)}
                      type="button"
                    >
                      <CheckCircle2 className="size-5" />
                    </button>

                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className={cn('font-semibold text-slate-900', isChecked && 'text-emerald-900 line-through')}>
                          {item.label}
                        </p>
                        <Badge className="rounded-full bg-slate-100 text-slate-600 hover:bg-slate-100">
                          {item.resourceType}
                        </Badge>
                      </div>

                      {item.notes ? <p className="text-sm text-slate-500">{item.notes}</p> : null}

                      <a
                        className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 transition-colors hover:text-sky-900"
                        href={item.resourceUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        <span>
                          {item.resourceTitle} · {item.resourceProvider}
                        </span>
                        <ExternalLink className="size-4" />
                      </a>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function InsightPanel({
  emptyLabel,
  items,
  title,
}: {
  emptyLabel: string
  items: string[]
  title: string
}) {
  return (
    <Card className="rounded-[2rem] border-white/80 bg-white/95 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.2)]">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length ? (
          <ul className="space-y-3 text-sm leading-7 text-slate-600">
            {items.map((item) => (
              <li className="flex gap-3" key={item}>
                <span className="mt-2 size-2 shrink-0 rounded-full bg-sky-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">{emptyLabel}</p>
        )}
      </CardContent>
    </Card>
  )
}

function SummaryMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.3rem] border border-white/20 bg-white/10 p-4">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-50/80">{label}</p>
      <p className="mt-2 text-lg font-bold tracking-[-0.03em] text-white">{value}</p>
    </div>
  )
}
