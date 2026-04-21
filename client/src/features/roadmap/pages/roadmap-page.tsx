import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  Sparkles,
  Target,
  UserRound,
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { AuthenticatedNavbar } from '@/components/shared/authenticated-navbar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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

const roadmapVariants: Record<string, RoadmapVariant> = {
  cybersecurity: {
    completionLabel: 'Est. Completion: 24 Days',
    currentRole: 'Junior Security Analyst',
    insight:
      'Your incident analysis scores are ahead of pace. The next sprint emphasizes threat hunting and escalation drills to strengthen SOC readiness.',
    progressLabel: '42% Complete • 6 tasks left',
    stages: [
      {
        ctaLabel: 'View Audit Notes',
        id: '01',
        items: [
          { label: 'Review SIEM alert workflow', state: 'done' },
          { label: 'Map MITRE ATT&CK coverage', state: 'done' },
          { label: 'Tune incident reporting template', state: 'done' },
        ],
        side: 'left',
        status: 'completed',
        title: 'Week 1: SOC Foundation',
      },
      {
        ctaLabel: 'Launch Detection Lab',
        description: 'Deepen threat detection, triage discipline, and investigation speed.',
        id: '02',
        items: [
          { label: 'Threat hunting simulation', meta: '60 min lab', state: 'active' },
          { label: 'Endpoint escalation scenarios', meta: 'AI review', state: 'active' },
        ],
        side: 'right',
        status: 'in-progress',
        title: 'Week 2: Detection Deep Dive',
      },
      {
        ctaLabel: 'Unlocks in 3 Days',
        id: '03',
        items: [
          { label: 'Live incident command drill', state: 'locked' },
          { label: 'Vulnerability prioritization sprint', state: 'locked' },
        ],
        side: 'left',
        status: 'locked',
        title: 'Week 3: Incident Command',
      },
      {
        description: 'Finalize analyst judgment, reporting, and stakeholder communication.',
        id: '04',
        items: [{ label: 'Executive incident brief', meta: 'Mentor checkpoint', state: 'locked' }],
        side: 'right',
        status: 'locked',
        title: 'Week 4: Analyst Readiness',
      },
    ],
    targetRole: 'SOC Analyst',
  },
  'product-design': {
    completionLabel: 'Est. Completion: 28 Days',
    currentRole: 'Mid-level Product Designer',
    insight:
      'Your portfolio audit shows standout strength in design systems. Week 3 now shifts more weight toward product strategy to maximize overall hiring readiness.',
    progressLabel: '30% Complete • 8 tasks left',
    stages: [
      {
        ctaLabel: 'View Report',
        id: '01',
        items: [
          { label: 'Audit existing design portfolio', state: 'done' },
          { label: 'Define Senior Role KPIs', state: 'done' },
          { label: 'Optimize LinkedIn & Resume', state: 'done' },
        ],
        side: 'left',
        status: 'completed',
        title: 'Week 1: Foundation',
      },
      {
        ctaLabel: 'Start Practice Session',
        description: 'Mastering systemic design thinking and high-level architectural decisions.',
        id: '02',
        items: [
          { label: 'Practice System Design', meta: '45 min session', state: 'active' },
          { label: 'Behavioral Edge Cases', meta: 'AI analysis', state: 'active' },
        ],
        side: 'right',
        status: 'in-progress',
        title: 'Week 2: Technical Deep Dive',
      },
      {
        ctaLabel: 'Unlocks in 4 Days',
        id: '03',
        items: [
          { label: 'Full-length AI Mock Interview', state: 'locked' },
          { label: 'Critical Reasoning Drills', state: 'locked' },
        ],
        side: 'left',
        status: 'locked',
        title: 'Week 3: Mock Simulations',
      },
      {
        description: 'Negotiation prep, final review, and readiness assessment.',
        id: '04',
        items: [{ label: 'Assigned to expert review', meta: 'AI + mentor handoff', state: 'locked' }],
        side: 'right',
        status: 'locked',
        title: 'Week 4: Final Polish',
      },
    ],
    targetRole: 'Senior Product Designer',
  },
  'software-engineering': {
    completionLabel: 'Est. Completion: 21 Days',
    currentRole: 'Frontend Web Developer',
    insight:
      'Your UI implementation speed is strong. The roadmap now leans harder into architecture and interview storytelling to round out senior-level readiness.',
    progressLabel: '36% Complete • 7 tasks left',
    stages: [
      {
        ctaLabel: 'View Scorecard',
        id: '01',
        items: [
          { label: 'Audit shipped frontend projects', state: 'done' },
          { label: 'Refine resume impact bullets', state: 'done' },
          { label: 'Set target company rubric', state: 'done' },
        ],
        side: 'left',
        status: 'completed',
        title: 'Week 1: Positioning',
      },
      {
        ctaLabel: 'Start Coding Sprint',
        description: 'Sharpen system design, debugging, and implementation clarity for interviews.',
        id: '02',
        items: [
          { label: 'Frontend architecture drill', meta: '50 min session', state: 'active' },
          { label: 'Bug triage under pressure', meta: 'AI feedback', state: 'active' },
        ],
        side: 'right',
        status: 'in-progress',
        title: 'Week 2: Engineering Depth',
      },
      {
        ctaLabel: 'Unlocks in 2 Days',
        id: '03',
        items: [
          { label: 'Live coding simulation', state: 'locked' },
          { label: 'Behavioral STAR refinement', state: 'locked' },
        ],
        side: 'left',
        status: 'locked',
        title: 'Week 3: Mock Panels',
      },
      {
        description: 'Finalize leadership signals, tradeoff framing, and offer readiness.',
        id: '04',
        items: [{ label: 'Hiring manager debrief rehearsal', meta: 'Coach review', state: 'locked' }],
        side: 'right',
        status: 'locked',
        title: 'Week 4: Offer Readiness',
      },
    ],
    targetRole: 'Senior Software Engineer',
  },
}

export function RoadmapPage() {
  const [searchParams] = useSearchParams()
  const requestedRoadmap = searchParams.get('roadmap')
  const [selectedRoadmap, setSelectedRoadmap] = useState<keyof typeof roadmapVariants>('product-design')

  useEffect(() => {
    if (requestedRoadmap && requestedRoadmap in roadmapVariants) {
      setSelectedRoadmap(requestedRoadmap as keyof typeof roadmapVariants)
    }
  }, [requestedRoadmap])

  const roadmap = roadmapVariants[selectedRoadmap]

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8fbff_0%,#eef3ff_40%,#f7faff_100%)]">
      <AuthenticatedNavbar />

      <main className="px-4 pb-8 md:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <section className="flex-1">
            <div className="flex flex-col gap-6">
              <Card className="overflow-hidden rounded-[2rem] border-white/70 bg-white/92 shadow-[0_26px_70px_-42px_rgba(37,99,235,0.22)]">
                <CardContent className="relative grid gap-6 p-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:p-8">
                  <div className="pointer-events-none absolute -right-20 -top-16 size-56 rounded-full bg-blue-100/55 blur-3xl" />

                  <div className="relative flex items-center gap-5">
                    <div className="relative">
                      <div className="flex size-[5.5rem] items-center justify-center rounded-[1.7rem] bg-linear-to-br from-slate-900 via-slate-800 to-blue-700 text-3xl font-black tracking-[-0.06em] text-white shadow-[0_24px_34px_-24px_rgba(37,99,235,0.7)]">
                        AR
                      </div>
                      <Badge className="absolute -bottom-2 -right-1 rounded-full bg-blue-600 px-3 py-1 text-[0.65rem] font-black uppercase tracking-[0.16em] text-white">
                        PRO
                      </Badge>
                    </div>

                    <div className="flex min-w-0 flex-col gap-2">
                      <h1 className="text-3xl font-black tracking-[-0.05em] text-slate-950 md:text-4xl">
                        Alex Rivera
                      </h1>
                      <p className="flex flex-wrap items-center gap-2 text-base text-slate-500 md:text-lg">
                        <label className="relative inline-flex items-center">
                          <select
                            aria-label="Select roadmap type"
                            className="appearance-none rounded-md border border-blue-100 bg-blue-50 px-3 py-1 pr-9 font-medium text-slate-700 outline-none transition-colors focus:border-blue-300 focus:bg-white"
                            onChange={(event) =>
                              setSelectedRoadmap(event.target.value as keyof typeof roadmapVariants)
                            }
                            value={selectedRoadmap}
                          >
                            <option value="product-design">Product Design Roadmap</option>
                            <option value="software-engineering">Software Engineering Roadmap</option>
                            <option value="cybersecurity">Cybersecurity Roadmap</option>
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-3 size-4 text-slate-400" />
                        </label>
                      </p>
                      <p className="text-sm text-slate-500">{roadmap.currentRole}</p>
                    </div>
                  </div>

                  <div className="relative flex min-w-[250px] flex-col gap-3 md:items-end">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-400">
                      <Target className="size-4 text-blue-600" />
                      <span>{roadmap.completionLabel}</span>
                    </div>
                    <div className="h-4 w-full overflow-hidden rounded-full bg-blue-100 md:w-72">
                      <div className="h-full w-[30%] rounded-full bg-blue-600" />
                    </div>
                    <p className="text-sm font-bold text-blue-700">{roadmap.progressLabel}</p>
                  </div>
                </CardContent>
              </Card>

              <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-white/35 px-4 py-8 shadow-[0_30px_80px_-54px_rgba(37,99,235,0.2)] backdrop-blur md:px-8 md:py-10">
                <div className="absolute bottom-0 left-6 top-0 w-px bg-linear-to-b from-blue-600 from-0% via-blue-600 via-38% to-blue-100 md:left-1/2" />

                <div className="relative flex flex-col gap-12">
                  {roadmap.stages.map((stage) => (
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
                          You&apos;re pacing faster than 85% of applicants.
                        </h2>
                        <p className="text-sm leading-7 text-blue-50/90">
                          {roadmap.insight}
                        </p>
                      </div>
                    </div>

                    <div className="relative flex w-full max-w-sm flex-col gap-3">
                      <Button className="h-12 rounded-2xl bg-white text-base font-semibold text-blue-700 hover:bg-blue-50">
                        View Skill Gap Analysis
                      </Button>
                      <Button
                        className="h-12 rounded-2xl border-white/24 bg-white/10 text-base font-semibold text-white hover:bg-white/18"
                        variant="outline"
                      >
                        Download Full Roadmap (PDF)
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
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
        {!isLeft ? (
          <StageNumberPill dimmed={isLocked} id={stage.id} />
        ) : (
          <div className="h-full" />
        )}
      </div>

      <div
        className={cn(
          'relative order-2 pl-12 md:pl-0',
          isLeft ? 'md:order-1 md:pr-12' : 'md:order-2 md:pl-12'
        )}
      >
        <div className="absolute left-[11px] top-8 md:left-auto md:right-auto md:top-6" />
        <StageDot status={stage.status} />
        <StageCard stage={stage} />
      </div>

      <div className={cn('hidden md:block', isLeft ? 'order-1' : 'order-2')}>
        {isLeft ? <StageNumberPill dimmed={isLocked} id={stage.id} /> : <div className="h-full" />}
      </div>
    </div>
  )
}

function StageDot({ status }: { status: RoadmapStageStatus }) {
  const isActive = status === 'in-progress'
  const isCompleted = status === 'completed'

  return (
    <div
      className={cn(
        'absolute left-0 top-6 z-10 flex size-9 items-center justify-center rounded-full border-4 md:left-1/2 md:-translate-x-1/2',
        isActive && 'border-white bg-blue-600 text-white shadow-[0_18px_28px_-16px_rgba(37,99,235,0.85)]',
        isCompleted && 'border-blue-600 bg-white text-blue-600 shadow-[0_16px_24px_-14px_rgba(37,99,235,0.55)]',
        !isActive && !isCompleted && 'border-slate-200 bg-slate-100 text-slate-300'
      )}
    >
      {isCompleted ? <Check className="size-4" /> : null}
      {isActive ? <Bot className="size-4" /> : null}
      {!isActive && !isCompleted ? <UserRound className="size-4" /> : null}
    </div>
  )
}

function StageNumberPill({ dimmed, id }: { dimmed: boolean; id: string }) {
  return (
    <div
      className={cn(
        'mt-[4.5rem] inline-flex rounded-[1.75rem] px-5 py-4',
        dimmed ? 'bg-slate-100/70' : 'bg-blue-50'
      )}
    >
      <span className={cn('text-5xl font-black tracking-[-0.06em]', dimmed ? 'text-slate-300' : 'text-blue-200')}>
        {id}
      </span>
    </div>
  )
}

function StageCard({ stage }: RoadmapStageProps) {
  const isActive = stage.status === 'in-progress'
  const isLocked = stage.status === 'locked'
  const isCompleted = stage.status === 'completed'

  return (
    <Card
      className={cn(
        'rounded-[1.9rem] border bg-white/90 shadow-[0_24px_54px_-44px_rgba(15,23,42,0.24)] backdrop-blur transition-all',
        isActive && 'border-blue-200 ring-4 ring-blue-100/80',
        isCompleted && 'border-slate-200/80 bg-white/78',
        isLocked && 'border-slate-200/60 bg-white/60 opacity-70 grayscale-[0.25]'
      )}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-4 p-6">
        <div className="flex flex-col gap-2">
          <CardTitle className="text-3xl font-bold tracking-[-0.05em] text-slate-950">
            {stage.title}
          </CardTitle>
          {stage.description ? (
            <CardDescription className="max-w-xl text-sm leading-7 text-slate-500">
              {stage.description}
            </CardDescription>
          ) : null}
        </div>
        <Badge
          className={cn(
            'rounded-full px-3 py-1.5 text-[0.68rem] font-black uppercase tracking-[0.18em]',
            isCompleted && 'bg-emerald-100 text-emerald-700',
            isActive && 'bg-blue-600 text-white',
            isLocked && 'bg-slate-100 text-slate-500'
          )}
        >
          {stage.status === 'in-progress'
            ? 'In Progress'
            : stage.status === 'completed'
              ? 'Completed'
              : 'Locked'}
        </Badge>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 px-6 pb-6 pt-0">
        {stage.items.map((item) => (
          <div
            className={cn(
              'flex items-center justify-between rounded-[1.4rem] border p-4 transition-all',
              item.state === 'active' && 'border-slate-100 bg-slate-50 hover:border-blue-200 hover:bg-blue-50/50',
              item.state === 'done' && 'border-transparent bg-transparent p-0',
              item.state === 'locked' && 'border-slate-100 bg-slate-50/70'
            )}
            key={item.label}
          >
            <div className="flex items-center gap-4">
              {item.state === 'active' ? (
                <div className="flex size-11 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-[0_12px_22px_-18px_rgba(15,23,42,0.3)]">
                  <Target className="size-4" />
                </div>
              ) : null}

              <div className="flex flex-col gap-1">
                <p
                  className={cn(
                    'text-sm font-semibold',
                    item.state === 'locked' ? 'text-slate-400' : 'text-slate-900',
                    item.state === 'done' && 'text-slate-500'
                  )}
                >
                  {item.label}
                </p>
                {item.meta ? (
                  <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-slate-400">
                    {item.meta}
                  </p>
                ) : null}
              </div>
            </div>

            {item.state === 'done' ? (
              <CheckCircle2 className="size-5 text-emerald-500" />
            ) : item.state === 'active' ? (
              <ArrowRight className="size-4 text-slate-300" />
            ) : (
              <Badge className="rounded-full bg-slate-100 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-slate-400">
                Locked
              </Badge>
            )}
          </div>
        ))}
      </CardContent>

      {stage.ctaLabel ? (
        <CardFooter className="px-6 pb-6 pt-0">
          <Button
            className={cn(
              'h-12 w-full rounded-2xl text-sm font-semibold',
              isCompleted && 'bg-transparent text-blue-700 shadow-none hover:bg-blue-50',
              isActive && 'shadow-[0_22px_32px_-20px_rgba(37,99,235,0.85)]',
              isLocked &&
                'border-slate-200 bg-transparent text-slate-400 shadow-none hover:bg-transparent hover:text-slate-400'
            )}
            disabled={isLocked}
            variant={isCompleted || isLocked ? 'outline' : 'default'}
          >
            {stage.ctaLabel}
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  )
}
