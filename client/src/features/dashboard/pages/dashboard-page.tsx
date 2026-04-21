import { useState } from 'react'
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CircleAlert,
  CircleCheckBig,
  Clock3,
  GraduationCap,
  Layers3,
  MapPin,
  Route,
  ShieldCheck,
  Sparkles,
  SquareTerminal,
  WalletCards,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { AuthenticatedNavbar } from '@/components/shared/authenticated-navbar'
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
import { jobOpportunities, type JobOpportunity } from '@/features/dashboard/lib/job-opportunities'
import { APP_ROUTES } from '@/lib/constants'

const stats = [
  { label: 'Applied', tone: 'text-blue-600', value: '24' },
  { label: 'Interviewing', tone: 'text-cyan-600', value: '8' },
  { label: 'Offers', tone: 'text-emerald-600', value: '2' },
]

export function DashboardPage() {
  const [selectedOpportunity, setSelectedOpportunity] = useState<JobOpportunity | null>(null)
  const [screeningOpportunity, setScreeningOpportunity] = useState<JobOpportunity | null>(null)
  const navigate = useNavigate()
  const screening = screeningOpportunity ? getResumeScreening(screeningOpportunity) : null

  const handleCreateRoadmap = (opportunity: JobOpportunity) => {
    const roadmapType = getRoadmapType(opportunity.title)
    setScreeningOpportunity(null)
    navigate(`${APP_ROUTES.roadmap}?roadmap=${roadmapType}`)
  }

  const handleStartMockInterview = (opportunity: JobOpportunity) => {
    setScreeningOpportunity(null)
    navigate(`${APP_ROUTES.mockInterview}?role=${encodeURIComponent(opportunity.title)}`)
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
                  Welcome back. Your AI coach already found fresh matches.
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-slate-600">
                  Your onboarding is complete. Start from the strongest roles and move directly into
                  focused mock interviews.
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

          <section className="grid gap-6 lg:grid-cols-2">
            {jobOpportunities.map((opportunity) => (
              <Card
                key={opportunity.title}
                className="rounded-[1.9rem] border-white/70 bg-white/92 shadow-[0_24px_70px_-44px_rgba(37,99,235,0.24)] backdrop-blur"
              >
                <CardContent className="p-6">
                  <div className="flex flex-col gap-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-4">
                        <div
                          className={`flex size-16 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br ${opportunity.tone} text-lg font-black tracking-[-0.04em] text-white shadow-lg shadow-slate-950/10`}
                        >
                          {opportunity.company.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0 space-y-1">
                          <h2 className="text-3xl font-bold tracking-[-0.05em] text-slate-950">
                            {opportunity.title}
                          </h2>
                          <p className="text-lg text-slate-500">
                            {opportunity.company} • {opportunity.location}
                          </p>
                        </div>
                      </div>

                      <Badge className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-700">
                        <Sparkles className="mr-1 size-3.5" />
                        {opportunity.match} Match
                      </Badge>
                    </div>

                    <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-500">
                      <JobMeta icon={Clock3} text={opportunity.schedule} />
                      <JobMeta icon={BriefcaseBusiness} text={opportunity.experience} />
                      <JobMeta icon={MapPin} text={opportunity.location} />
                    </div>

                    <p className="text-sm leading-7 text-slate-600">{opportunity.overview}</p>

                    <div className="flex flex-wrap gap-3 pt-1">
                      <Button
                        className="h-12 flex-1 rounded-2xl border border-blue-200 bg-white text-base font-semibold text-blue-700 hover:bg-blue-50"
                        onClick={() => setSelectedOpportunity(opportunity)}
                        variant="outline"
                      >
                        View Details
                      </Button>
                      <Button
                        className="h-12 flex-1 rounded-2xl text-base font-semibold shadow-[0_14px_24px_-16px_rgba(37,99,235,0.8)]"
                        onClick={() => setScreeningOpportunity(opportunity)}
                      >
                        Apply Job
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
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
                      Level up your skills with role-specific practice.
                    </h2>
                    <p className="max-w-2xl text-base leading-8 text-blue-50/90">
                      Our coach analyzed hundreds of successful interview loops and selected the
                      highest-signal drills for the roles you match best.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Button className="h-12 rounded-2xl bg-white px-6 text-base font-semibold text-blue-700 hover:bg-blue-50">
                    Unlock Prep Kit
                    <ArrowRight data-icon="inline-end" />
                  </Button>
                  <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white/90">
                    <Layers3 className="size-4" />
                    500+ interview patterns analyzed
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-[2rem] border-white/70 bg-linear-to-br from-sky-400 via-blue-400 to-blue-500 text-white shadow-[0_28px_80px_-36px_rgba(14,116,244,0.45)]">
              <CardHeader className="space-y-3 p-8 pb-4">
                <CardTitle className="text-4xl font-black tracking-[-0.05em]">Weekly Goal</CardTitle>
                <CardDescription className="text-base leading-7 text-blue-50/90">
                  3/5 interviews completed
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 p-8 pt-2">
                <div className="h-4 overflow-hidden rounded-full bg-white/20">
                  <div className="h-full w-3/5 rounded-full bg-white" />
                </div>

                <div className="grid gap-3 text-sm text-white/90">
                  <GoalRow icon={MapPin} label="Remote-first engineering track active" />
                  <GoalRow icon={Building2} label="4 shortlisted companies this week" />
                  <GoalRow icon={Sparkles} label="AI feedback ready for your next session" />
                </div>

                <Button className="h-12 w-full rounded-2xl bg-white text-base font-semibold text-blue-700 hover:bg-blue-50">
                  Continue Practice
                </Button>
              </CardContent>
            </Card>
          </section>
        </div>
      </main>

      <Dialog
        className="max-h-[min(90vh,860px)] w-[min(100%,860px)] overflow-hidden"
        description={selectedOpportunity?.overview}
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

                setScreeningOpportunity(selectedOpportunity)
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
        className="max-h-[min(94vh,860px)] w-[min(100%,1280px)] overflow-hidden"
        description={
          screeningOpportunity
            ? `AI resume screening for ${screeningOpportunity.title} before mock interview access.`
            : undefined
        }
        footer={
          screeningOpportunity && screening ? (
            <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-end">
              <Button onClick={() => setScreeningOpportunity(null)} variant="outline">
                Close
              </Button>
              <Button onClick={() => handleCreateRoadmap(screeningOpportunity)} variant="outline">
                Create Role Roadmap
                <Route data-icon="inline-end" />
              </Button>
              {screening.passed ? (
                <Button onClick={() => handleStartMockInterview(screeningOpportunity)}>
                  Start Mock Interview
                </Button>
              ) : null}
            </div>
          ) : undefined
        }
        onClose={() => setScreeningOpportunity(null)}
        open={screeningOpportunity !== null}
        title={screeningOpportunity?.title ? `${screeningOpportunity.title} Resume Score` : 'AI Resume Score'}
      >
        {screeningOpportunity && screening ? (
          <ResumeScreeningResult opportunity={screeningOpportunity} screening={screening} />
        ) : null}
      </Dialog>
    </div>
  )
}

type RoadmapType = 'cybersecurity' | 'product-design' | 'software-engineering'

interface ResumeScreening {
  focusAreas: string[]
  gaps: string[]
  passed: boolean
  score: number
}

function getRoadmapType(title: string): RoadmapType {
  const normalized = title.toLowerCase()

  if (
    normalized.includes('soc') ||
    normalized.includes('cybersecurity') ||
    normalized.includes('penetration')
  ) {
    return 'cybersecurity'
  }

  if (normalized.includes('ui/ux') || normalized.includes('designer')) {
    return 'product-design'
  }

  return 'software-engineering'
}

function getResumeScreening(opportunity: JobOpportunity): ResumeScreening {
  const baseScore = Number.parseInt(opportunity.match, 10)
  const certificationLift = Math.min(opportunity.requiredSkills.certifications.length * 2, 4)
  const score = Math.max(68, Math.min(98, baseScore - 7 + certificationLift))

  return {
    focusAreas: opportunity.requiredSkills.technical.slice(0, 4),
    gaps: opportunity.qualifications.slice(0, 3),
    passed: score >= 82,
    score,
  }
}

interface GoalRowProps {
  icon: typeof Sparkles
  label: string
}

function GoalRow({ icon: Icon, label }: GoalRowProps) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
      <div className="flex size-9 items-center justify-center rounded-xl bg-white/14">
        <Icon className="size-4" />
      </div>
      <span>{label}</span>
    </div>
  )
}

interface JobMetaProps {
  icon: typeof WalletCards
  text: string
}

function JobMeta({ icon: Icon, text }: JobMetaProps) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="size-4" />
      <span>{text}</span>
    </div>
  )
}

interface ResumeScreeningResultProps {
  opportunity: JobOpportunity
  screening: ResumeScreening
}

function ResumeScreeningResult({ opportunity, screening }: ResumeScreeningResultProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-[220px_minmax(0,1fr)]">
        <div className="rounded-[1.7rem] border border-blue-100 bg-linear-to-br from-blue-600 to-blue-500 p-5 text-white shadow-[0_24px_44px_-30px_rgba(37,99,235,0.75)]">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-blue-100">Resume Score</p>
          <div className="mt-4 flex items-end gap-2">
            <span className="text-6xl font-black tracking-[-0.08em]">{screening.score}</span>
            <span className="pb-2 text-lg font-semibold text-blue-100">/ 100</span>
          </div>
          <Badge className="mt-4 rounded-full bg-white/14 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-white">
            {screening.passed ? 'Passed' : 'Needs work'}
          </Badge>
        </div>

        <div className="rounded-[1.7rem] border border-slate-200 bg-white p-5">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl ${
                screening.passed ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
              }`}
            >
              {screening.passed ? (
                <CircleCheckBig className="size-5" />
              ) : (
                <CircleAlert className="size-5" />
              )}
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold tracking-[-0.03em] text-slate-950">
                {screening.passed
                  ? 'Your resume cleared the AI readiness check.'
                  : 'Your resume needs more alignment before interview practice.'}
              </h3>
              <p className="text-sm leading-7 text-slate-600">
                {screening.passed
                  ? `The resume is well aligned for ${opportunity.title}. You can proceed to the mock interview now or generate a role-specific roadmap to sharpen weaker areas first.`
                  : `The resume is not yet strong enough for ${opportunity.title}. Generate a roadmap for this role, improve the highlighted gaps, then retry the mock interview.`}
              </p>
            </div>
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <SectionHeading icon={Sparkles} title="Strongest Matches" />
        <div className="rounded-[1.4rem] border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap gap-2">
            {screening.focusAreas.map((focusArea) => (
              <Badge
                className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700"
                key={focusArea}
                variant="outline"
              >
                {focusArea}
              </Badge>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <SectionHeading icon={GraduationCap} title="Improve Before Interview" />
        <DetailList items={screening.gaps} />
      </section>
    </div>
  )
}

interface JobDetailsProps {
  opportunity: JobOpportunity
}

function JobDetails({ opportunity }: JobDetailsProps) {
  return (
    <div className="dashboard-job-details space-y-6">
      <div className="rounded-[1.6rem] border border-blue-100 bg-blue-50/70 p-5">
        <div className="flex flex-wrap items-center gap-3">
          <Badge className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-slate-700">
            {opportunity.company}
          </Badge>
          <Badge className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-slate-700">
            {opportunity.schedule}
          </Badge>
          <Badge className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-slate-700">
            {opportunity.location}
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
        <SkillGroup label="Technical" skills={opportunity.requiredSkills.technical} />
        <SkillGroup label="Soft" skills={opportunity.requiredSkills.soft} />
        <SkillGroup
          emptyLabel="No certifications specified"
          label="Certifications"
          skills={opportunity.requiredSkills.certifications}
        />
      </section>

      {opportunity.responsibilities?.length ? (
        <section className="space-y-3">
          <SectionHeading icon={Layers3} title="Responsibilities" />
          <DetailList items={opportunity.responsibilities} />
        </section>
      ) : null}

      <section className="space-y-3">
        <SectionHeading icon={GraduationCap} title="Qualifications" />
        <DetailList items={opportunity.qualifications} />
      </section>
    </div>
  )
}

interface SectionHeadingProps {
  icon: typeof BriefcaseBusiness
  title: string
}

function SectionHeading({ icon: Icon, title }: SectionHeadingProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
        <Icon className="size-4.5" />
      </div>
      <h3 className="text-lg font-bold tracking-[-0.03em] text-slate-950">{title}</h3>
    </div>
  )
}

interface SkillGroupProps {
  emptyLabel?: string
  label: string
  skills: string[]
}

function SkillGroup({ emptyLabel = 'Not specified', label, skills }: SkillGroupProps) {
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

interface DetailListProps {
  items: string[]
}

function DetailList({ items }: DetailListProps) {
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
