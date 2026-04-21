import {
  ArrowRight,
  Check,
  CheckCircle2,
  Sparkles,
  Target,
  UserRound,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { AuthenticatedNavbar } from '@/components/shared/authenticated-navbar'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingState } from '@/components/ui/loading-state'
import { useAuth } from '@/features/auth/auth-context'
import { apiClient, extractApiData, getApiErrorMessage } from '@/lib/axios'
import { APP_ROUTES } from '@/lib/constants'
import { cn } from '@/lib/utils'

type RoadmapItemState = 'done' | 'active' | 'locked'
type RoadmapStageStatus = 'completed' | 'in-progress' | 'locked'
type RoadmapStageSide = 'left' | 'right'

interface RoadmapItem {
  label: string
  meta?: string
  state: RoadmapItemState
}

interface RoadmapStageData {
  ctaLabel?: string
  description?: string
  id: string
  items: RoadmapItem[]
  side: RoadmapStageSide
  status: RoadmapStageStatus
  title: string
}

interface RoadmapVariant {
  completionLabel: string
  currentRole: string
  insight: string
  progressLabel: string
  stages: RoadmapStageData[]
  targetRole: string
}

interface SkillGroups {
  certifications: string[]
  soft: string[]
  technical: string[]
}

interface AssessmentResponse {
  jobId: string
  qualified: boolean
  matchScore: number
  recommendation: 'apply_now' | 'apply_with_minor_improvements' | 'follow_roadmap_first'
  summary: string
  strengths: string[]
  gaps: string[]
  matchedSkills: SkillGroups
  missingSkills: SkillGroups
  roadmap: RoadmapVariant
}

interface LearningRecommendation {
  skillOrCertification: string
  title: string
  provider: string
  url: string
  type: string
}

interface JobPostingSummary {
  id: string
  companyName: string
  title: string
  roleLevel: string
  industry: string
}

interface ApplicationRecord {
  id: string
  jobPostingId: string
  status: string
}

export function RoadmapPage() {
  const { isAuthenticated, isReady } = useAuth()
  const navigate = useNavigate()
  const [jobs, setJobs] = useState<JobPostingSummary[]>([])
  const [applications, setApplications] = useState<ApplicationRecord[]>([])
  const [selectedJobId, setSelectedJobId] = useState('')
  const [assessment, setAssessment] = useState<AssessmentResponse | null>(null)
  const [resources, setResources] = useState<LearningRecommendation[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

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
    if (selectedJobId) {
      void loadRoadmap(selectedJobId)
    } else if (applications.length) {
      setAssessment(null)
      setResources([])
      setIsLoading(false)
    }
  }, [selectedJobId])

  const loadRoadmapOptions = async () => {
    setIsLoading(true)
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
        setResources([])
      }
    } catch (loadError) {
      setError(getApiErrorMessage(loadError))
      setJobs([])
      setApplications([])
      setAssessment(null)
      setResources([])
    } finally {
      setIsLoading(false)
    }
  }

  const loadRoadmap = async (targetJobId: string) => {
    setIsLoading(true)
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

      const missingSkills = [
        ...assessmentData.missingSkills.technical,
        ...assessmentData.missingSkills.soft,
        ...assessmentData.missingSkills.certifications,
      ]

      if (missingSkills.length) {
        const resourcesResponse = await apiClient.post('/jobs/learning-recommendations', {
          missingSkills: [...assessmentData.missingSkills.technical, ...assessmentData.missingSkills.soft],
          missingCertifications: assessmentData.missingSkills.certifications,
        })
        setResources(
          extractApiData<{ recommendations: LearningRecommendation[] }>(resourcesResponse.data)?.recommendations ?? [],
        )
      } else {
        setResources([])
      }
    } catch (loadError) {
      setError(getApiErrorMessage(loadError))
      setAssessment(null)
      setResources([])
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return <LoadingState className="page-loader" label="Building roadmap" />
  }

  const selectedJob = jobs.find((job) => job.id === selectedJobId) ?? null

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8fbff_0%,#eef3ff_40%,#f7faff_100%)]">
      <AuthenticatedNavbar />

      <main className="px-4 pb-8 md:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">
          {error ? (
            <Alert className="mt-6" variant="destructive">
              <AlertTitle>Roadmap request failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <section className="py-6">
            <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_26px_70px_-42px_rgba(37,99,235,0.22)]">
              <CardHeader>
                <CardTitle>Select an applied job</CardTitle>
                <CardDescription>
                  The roadmap is generated from the job you already applied to.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {jobs.length ? (
                  <select
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-900"
                    value={selectedJobId}
                    onChange={(event) => setSelectedJobId(event.target.value)}
                  >
                    {jobs.map((job) => {
                      const matchingApplication = applications.find((application) => application.jobPostingId === job.id)
                      return (
                        <option key={job.id} value={job.id}>
                          {job.title} • {job.companyName}
                          {matchingApplication ? ` • ${matchingApplication.status}` : ''}
                        </option>
                      )
                    })}
                  </select>
                ) : (
                  <p className="text-sm text-slate-500">
                    No applied jobs found yet. Apply to a job first, then return here to view a roadmap.
                  </p>
                )}
              </CardContent>
            </Card>
          </section>

          {assessment ? (
            <section className="flex-1 py-6">
              <div className="flex flex-col gap-6">
                <Card className="overflow-hidden rounded-[2rem] border-white/70 bg-white/92 shadow-[0_26px_70px_-42px_rgba(37,99,235,0.22)]">
                  <CardContent className="relative grid gap-6 p-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:p-8">
                    <div className="pointer-events-none absolute -right-20 -top-16 size-56 rounded-full bg-blue-100/55 blur-3xl" />

                    <div className="relative flex items-center gap-5">
                      <div className="relative">
                        <div className="flex size-[5.5rem] items-center justify-center rounded-[1.7rem] bg-linear-to-br from-slate-900 via-slate-800 to-blue-700 text-3xl font-black tracking-[-0.06em] text-white shadow-[0_24px_34px_-24px_rgba(37,99,235,0.7)]">
                          <Target className="size-8" />
                        </div>
                        <Badge className="absolute -bottom-2 -right-1 rounded-full bg-blue-600 px-3 py-1 text-[0.65rem] font-black uppercase tracking-[0.16em] text-white">
                          {assessment.matchScore}% Match
                        </Badge>
                      </div>

                      <div className="flex min-w-0 flex-col gap-2">
                        <h1 className="text-3xl font-black tracking-[-0.05em] text-slate-950 md:text-4xl">
                          {assessment.roadmap.targetRole}
                        </h1>
                        <p className="text-base text-slate-500 md:text-lg">
                          {selectedJob ? `${selectedJob.title} • ${selectedJob.companyName}` : `Job-based roadmap for ${assessment.jobId}`}
                        </p>
                        <p className="text-sm text-slate-500">{assessment.roadmap.currentRole}</p>
                      </div>
                    </div>

                    <div className="relative flex min-w-[250px] flex-col gap-3 md:items-end">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-400">
                        <Target className="size-4 text-blue-600" />
                        <span>{assessment.roadmap.completionLabel}</span>
                      </div>
                      <div className="h-4 w-full overflow-hidden rounded-full bg-blue-100 md:w-72">
                        <div className="h-full rounded-full bg-blue-600" style={{ width: `${assessment.matchScore}%` }} />
                      </div>
                      <p className="text-sm font-bold text-blue-700">{assessment.roadmap.progressLabel}</p>
                    </div>
                  </CardContent>
                </Card>

                <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-white/35 px-4 py-8 shadow-[0_30px_80px_-54px_rgba(37,99,235,0.2)] backdrop-blur md:px-8 md:py-10">
                  <div className="absolute bottom-0 left-6 top-0 w-px bg-linear-to-b from-blue-600 from-0% via-blue-600 via-38% to-blue-100 md:left-1/2" />

                  <div className="relative flex flex-col gap-12">
                    {assessment.roadmap.stages.map((stage: RoadmapStageData) => (
                      <RoadmapStage key={stage.id} stage={stage} />
                    ))}
                  </div>

                  <Card className="mt-6 overflow-hidden rounded-[2rem] border-transparent bg-linear-to-r from-blue-700 via-blue-600 to-sky-500 text-white shadow-[0_32px_70px_-40px_rgba(37,99,235,0.65)]">
                    <CardContent className="relative flex flex-col gap-8 p-8 lg:flex-row lg:items-center lg:justify-between">
                      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.18),transparent_38%)]" />

                      <div className="relative flex max-w-2xl flex-col gap-4">
                        <Badge className="w-fit rounded-full bg-white/14 px-4 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.24em] text-white">
                          <Sparkles className="mr-1 size-3.5" />
                          AI Readiness Insight
                        </Badge>
                        <div className="flex flex-col gap-2">
                          <h2 className="text-3xl font-black tracking-[-0.04em]">
                            {assessment.qualified ? 'You are close to applying now.' : 'Close the gaps before applying.'}
                          </h2>
                          <p className="text-sm leading-7 text-blue-50/90">{assessment.roadmap.insight}</p>
                          <p className="text-sm leading-7 text-blue-50/90">{assessment.summary}</p>
                        </div>
                      </div>

                      <div className="relative flex w-full max-w-sm flex-col gap-3">
                        <Button className="h-12 rounded-2xl bg-white text-base font-semibold text-blue-700 hover:bg-blue-50">
                          Recommendation: {assessment.recommendation.replaceAll('_', ' ')}
                        </Button>
                        <Button
                          className="h-12 rounded-2xl border-white/24 bg-white/10 text-base font-semibold text-white hover:bg-white/18"
                          variant="outline"
                        >
                          Missing skills: {assessment.gaps.length}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.95fr)]">
                  <InfoPanel
                    items={assessment.strengths}
                    title="Current strengths"
                    emptyLabel="No strengths were returned by the assessment."
                  />
                  <InfoPanel
                    items={assessment.gaps}
                    title="Primary gaps"
                    emptyLabel="No gaps were returned by the assessment."
                  />
                </div>

                <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_26px_70px_-42px_rgba(37,99,235,0.22)]">
                  <CardHeader>
                    <CardTitle>Learning resources</CardTitle>
                    <CardDescription>
                      Resource links are derived from the selected job&apos;s missing skills and certifications.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-4">
                    {resources.length ? (
                      resources.map((resource: LearningRecommendation) => (
                        <a
                          className="rounded-[1.4rem] border border-slate-200 bg-white p-5 transition-colors hover:border-blue-200 hover:bg-blue-50/40"
                          href={resource.url}
                          key={`${resource.skillOrCertification}-${resource.url}`}
                          rel="noreferrer"
                          target="_blank"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="space-y-1">
                              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">
                                {resource.skillOrCertification}
                              </p>
                              <h3 className="text-lg font-bold tracking-[-0.03em] text-slate-950">{resource.title}</h3>
                              <p className="text-sm text-slate-500">{resource.provider}</p>
                            </div>
                            <ArrowRight className="mt-1 size-4 shrink-0 text-blue-700" />
                          </div>
                        </a>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">No additional resource links were needed for this roadmap.</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </section>
          ) : null}
        </div>
      </main>
    </div>
  )
}

function InfoPanel({
  emptyLabel,
  items,
  title,
}: {
  emptyLabel: string
  items: string[]
  title: string
}) {
  return (
    <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_26px_70px_-42px_rgba(37,99,235,0.22)]">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length ? (
          <ul className="space-y-3 text-sm leading-7 text-slate-600">
            {items.map((item) => (
              <li className="flex gap-3" key={item}>
                <span className="mt-2 size-2 shrink-0 rounded-full bg-blue-500" />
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

interface RoadmapStageProps {
  stage: RoadmapStageData
}

function RoadmapStage({ stage }: RoadmapStageProps) {
  const isLeft = stage.side === 'left'
  const isLocked = stage.status === 'locked'

  return (
    <div className="relative grid gap-5 md:grid-cols-2 md:gap-16">
      <div className={cn('hidden md:block', isLeft ? 'order-2' : 'order-1')}>
        {!isLeft ? <StageNumberPill dimmed={isLocked} id={stage.id} /> : <div className="h-full" />}
      </div>

      <div
        className={cn(
          'relative order-2 pl-12 md:pl-0',
          isLeft ? 'md:order-1 md:pr-12' : 'md:order-2 md:pl-12',
        )}
      >
        <div className="absolute left-1 top-6 flex size-8 items-center justify-center rounded-full bg-white shadow-md md:hidden">
          <span className="text-xs font-bold text-blue-700">{stage.id}</span>
        </div>

        <Card
          className={cn(
            'rounded-[1.7rem] border-white/70 bg-white/90 shadow-[0_24px_50px_-32px_rgba(15,23,42,0.16)]',
            isLocked && 'bg-white/75',
          )}
        >
          <CardHeader className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge className={StageBadgeClassname(stage.status)}>{stage.status.replace('-', ' ')}</Badge>
              {stage.ctaLabel ? (
                <Button className="h-9 rounded-full px-4 text-sm" variant="outline">
                  {stage.ctaLabel}
                </Button>
              ) : null}
            </div>
            <div className="space-y-2">
              <CardTitle className="text-2xl font-black tracking-[-0.04em] text-slate-950">{stage.title}</CardTitle>
              {stage.description ? <CardDescription className="text-sm leading-7 text-slate-500">{stage.description}</CardDescription> : null}
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            {stage.items.map((item) => (
              <div
                className={cn(
                  'flex items-start gap-3 rounded-[1.2rem] border border-slate-200 bg-slate-50/80 px-4 py-3',
                  item.state === 'active' && 'border-blue-100 bg-blue-50/80',
                )}
                key={`${stage.id}-${item.label}`}
              >
                <div
                  className={cn(
                    'mt-1 flex size-8 shrink-0 items-center justify-center rounded-full',
                    item.state === 'done' && 'bg-emerald-100 text-emerald-600',
                    item.state === 'active' && 'bg-blue-100 text-blue-600',
                    item.state === 'locked' && 'bg-slate-200 text-slate-500',
                  )}
                >
                  {item.state === 'done' ? <CheckCircle2 className="size-4" /> : item.state === 'active' ? <Target className="size-4" /> : <Check className="size-4" />}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{item.label}</p>
                  {item.meta ? <p className="mt-1 text-sm text-slate-500">{item.meta}</p> : null}
                </div>
              </div>
            ))}
          </CardContent>

          <CardFooter className="flex items-center justify-between border-t border-slate-100 pt-5 text-sm text-slate-500">
            <span className="inline-flex items-center gap-2">
              <UserRound className="size-4 text-blue-600" />
              {isLocked ? 'Locked until earlier steps are complete' : 'Aligned to your target job'}
            </span>
            <span className="font-semibold text-blue-700">Stage {stage.id}</span>
          </CardFooter>
        </Card>
      </div>

      <div className={cn('hidden md:flex md:items-start', isLeft ? 'order-1 justify-end' : 'order-2 justify-start')}>
        {isLeft ? <StageNumberPill dimmed={isLocked} id={stage.id} /> : <div className="h-full" />}
      </div>
    </div>
  )
}

function StageNumberPill({ dimmed, id }: { dimmed?: boolean; id: string }) {
  return (
    <div
      className={cn(
        'flex h-12 w-12 items-center justify-center rounded-full border border-blue-100 bg-white text-sm font-black tracking-[0.16em] text-blue-700 shadow-[0_16px_35px_-25px_rgba(37,99,235,0.4)]',
        dimmed && 'border-slate-200 text-slate-400',
      )}
    >
      {id}
    </div>
  )
}

function StageBadgeClassname(status: RoadmapStageStatus) {
  if (status === 'completed') {
    return 'rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700'
  }

  if (status === 'in-progress') {
    return 'rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-blue-700'
  }

  return 'rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-slate-500'
}
