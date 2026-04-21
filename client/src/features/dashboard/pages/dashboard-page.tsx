import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Clock3,
  Layers3,
  MapPin,
  Sparkles,
  WalletCards,
} from 'lucide-react'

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

const stats = [
  { label: 'Applied', tone: 'text-blue-600', value: '24' },
  { label: 'Interviewing', tone: 'text-cyan-600', value: '8' },
  { label: 'Offers', tone: 'text-emerald-600', value: '2' },
]

const opportunities = [
  {
    company: 'Stripe',
    experience: '5+ yrs exp',
    location: 'Remote',
    match: '98%',
    salary: '$165k - $210k',
    schedule: 'Full-time',
    title: 'Senior Product Engineer',
    tone: 'from-slate-950 via-slate-900 to-slate-700',
  },
  {
    company: 'Airbnb',
    experience: '8+ yrs exp',
    location: 'San Francisco, CA',
    match: '94%',
    salary: '$190k - $245k',
    schedule: 'Hybrid',
    title: 'Staff Frontend Architect',
    tone: 'from-rose-700 via-rose-600 to-orange-500',
  },
  {
    company: 'Figma',
    experience: '6+ yrs exp',
    location: 'New York, NY',
    match: '89%',
    salary: '$150k - $200k',
    schedule: 'On-site',
    title: 'Design Systems Lead',
    tone: 'from-slate-950 via-sky-700 to-cyan-400',
  },
  {
    company: 'Linear',
    experience: '4+ yrs exp',
    location: 'Remote',
    match: '86%',
    salary: '$170k - $220k',
    schedule: 'Full-time',
    title: 'Infrastructure Engineer',
    tone: 'from-slate-950 via-slate-800 to-slate-500',
  },
]

export function DashboardPage() {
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
            {opportunities.map((opportunity) => (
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
                      <JobMeta icon={WalletCards} text={opportunity.salary} />
                      <JobMeta icon={Clock3} text={opportunity.schedule} />
                      <JobMeta icon={BriefcaseBusiness} text={opportunity.experience} />
                    </div>

                    <div className="flex flex-wrap gap-3 pt-1">
                      <Button
                        className="h-12 flex-1 rounded-2xl border border-blue-200 bg-white text-base font-semibold text-blue-700 hover:bg-blue-50"
                        variant="outline"
                      >
                        View Details
                      </Button>
                      <Button className="h-12 flex-1 rounded-2xl text-base font-semibold shadow-[0_14px_24px_-16px_rgba(37,99,235,0.8)]">
                        Start Mock Interview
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
    </div>
  )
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
