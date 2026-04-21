import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock3,
  Code2,
  MessageSquareQuote,
  RotateCcw,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { AuthenticatedNavbar } from '@/components/shared/authenticated-navbar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { APP_ROUTES } from '@/lib/constants'

const strengths = [
  'Explained the hash map strategy before coding, which showed clear intent and time-complexity awareness.',
  'Moved through implementation without overengineering, keeping the solution aligned with the problem constraints.',
  'Handled the coding environment confidently and recovered cleanly after test execution feedback.',
]

const focusAreas = [
  'Narrate tradeoffs earlier. Mention why a brute-force approach is rejected before diving into the optimal one.',
  'Close with tighter complexity language. State both runtime and space complexity in one concise sentence.',
  'Use one validation example out loud after coding to reinforce confidence and reduce silent gaps.',
]

const transcriptHighlights = [
  {
    label: 'Strong moment',
    quote: 'I’ll use a hash map so I can find complements in constant time while iterating once.',
    tone: 'border-emerald-200 bg-emerald-50/80 text-emerald-700',
  },
  {
    label: 'Coaching note',
    quote: 'Before coding, explicitly compare this against the nested-loop baseline to show decision quality.',
    tone: 'border-amber-200 bg-amber-50/90 text-amber-700',
  },
]

export function InterviewAnalysisPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const role = searchParams.get('role') ?? 'Technical Support Engineer'

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f4f8ff_0%,#ebf2ff_46%,#f8fbff_100%)]">
      <AuthenticatedNavbar />

      <main className="relative overflow-hidden px-6 pb-10 pt-4 md:px-8 lg:px-10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(circle_at_top,#dbe8ff_0%,rgba(219,232,255,0.38)_38%,transparent_75%)]" />
        <div className="pointer-events-none absolute -left-24 top-28 h-72 w-72 rounded-full bg-sky-100/70 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 top-20 h-80 w-80 rounded-full bg-blue-100/60 blur-3xl" />

        <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-6">
          <section className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]">
            <Card className="overflow-hidden rounded-[2rem] border-white/70 bg-white/92 shadow-[0_28px_80px_-44px_rgba(37,99,235,0.24)]">
              <CardContent className="relative p-8 md:p-10">
                <div className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full bg-blue-100/70 blur-3xl" />

                <div className="relative flex flex-col gap-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge className="rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-blue-700">
                      AI interview analysis
                    </Badge>
                    <Badge className="rounded-full bg-slate-900 px-4 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-white">
                      Technical round complete
                    </Badge>
                  </div>

                  <div className="space-y-4">
                    <h1 className="max-w-4xl text-5xl font-black tracking-[-0.06em] text-slate-950 md:text-6xl">
                      Your interview debrief is ready.
                    </h1>
                    <p className="max-w-3xl text-lg leading-8 text-slate-600">
                      Here is the post-session analysis for your <span className="font-semibold text-slate-900">{role}</span> technical interview, including communication quality, coding signal, and the fastest areas to improve before your next round.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <ScoreCard icon={TrendingUp} label="Overall Signal" tone="text-blue-700" value="8.4/10" />
                    <ScoreCard icon={Code2} label="Coding Clarity" tone="text-emerald-700" value="86%" />
                    <ScoreCard icon={MessageSquareQuote} label="Communication" tone="text-amber-700" value="79%" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-[2rem] border-transparent bg-linear-to-br from-slate-950 via-slate-900 to-blue-900 text-white shadow-[0_30px_90px_-40px_rgba(15,23,42,0.68)]">
              <CardContent className="flex h-full flex-col justify-between gap-8 p-8">
                <div className="space-y-5">
                  <div className="flex size-16 items-center justify-center rounded-2xl bg-white/10 text-blue-200">
                    <Bot className="size-8" />
                  </div>
                  <div className="space-y-3">
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200/80">
                      AI summary
                    </p>
                    <h2 className="text-3xl font-black tracking-[-0.05em] text-white">
                      Strong problem-solving signal with room to tighten narration.
                    </h2>
                    <p className="text-sm leading-7 text-slate-300">
                      You demonstrated the right solution path quickly. The biggest gap was not technical correctness, but making your decision-making more explicit while coding.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <ActionButton
                    label="Retry Technical Interview"
                    onClick={() =>
                      navigate(`${APP_ROUTES.mockInterview}?phase=technical&role=${encodeURIComponent(role)}`)
                    }
                    variant="primary"
                  />
                  <ActionButton
                    label="Back To Dashboard"
                    onClick={() => navigate(APP_ROUTES.dashboard)}
                    variant="secondary"
                  />
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_24px_70px_-42px_rgba(37,99,235,0.2)]">
              <CardHeader className="space-y-3 p-8 pb-4">
                <CardTitle className="flex items-center gap-3 text-3xl font-black tracking-[-0.05em] text-slate-950">
                  <CheckCircle2 className="size-7 text-emerald-500" />
                  What Went Well
                </CardTitle>
                <CardDescription className="text-base leading-7 text-slate-500">
                  These moments increased interviewer confidence during the round.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 p-8 pt-2">
                {strengths.map((item) => (
                  <InsightRow icon={Sparkles} key={item} text={item} tone="emerald" />
                ))}
              </CardContent>
            </Card>

            <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_24px_70px_-42px_rgba(37,99,235,0.2)]">
              <CardHeader className="space-y-3 p-8 pb-4">
                <CardTitle className="flex items-center gap-3 text-3xl font-black tracking-[-0.05em] text-slate-950">
                  <Target className="size-7 text-blue-600" />
                  Focus For Next Round
                </CardTitle>
                <CardDescription className="text-base leading-7 text-slate-500">
                  The highest-impact changes to improve perceived seniority and confidence.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 p-8 pt-2">
                {focusAreas.map((item) => (
                  <InsightRow icon={ArrowRight} key={item} text={item} tone="blue" />
                ))}
              </CardContent>
            </Card>
          </section>

          <section className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_24px_70px_-42px_rgba(37,99,235,0.2)]">
              <CardHeader className="space-y-3 p-8 pb-4">
                <CardTitle className="text-3xl font-black tracking-[-0.05em] text-slate-950">
                  Transcript Highlights
                </CardTitle>
                <CardDescription className="text-base leading-7 text-slate-500">
                  Sample moments extracted from the session to show what to preserve and what to sharpen.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 p-8 pt-2">
                {transcriptHighlights.map((item) => (
                  <div className={`rounded-[1.5rem] border p-5 ${item.tone}`} key={item.label}>
                    <p className="text-xs font-bold uppercase tracking-[0.18em]">{item.label}</p>
                    <p className="mt-3 text-sm leading-7">{item.quote}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="rounded-[2rem] border-transparent bg-linear-to-br from-blue-600 via-blue-500 to-cyan-400 text-white shadow-[0_30px_90px_-40px_rgba(37,99,235,0.56)]">
              <CardHeader className="space-y-3 p-8 pb-4">
                <CardTitle className="text-3xl font-black tracking-[-0.05em]">
                  Session Snapshot
                </CardTitle>
                <CardDescription className="text-base leading-7 text-blue-50/90">
                  A quick summary of the round before you jump into another attempt.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 p-8 pt-2">
                <MetricTile icon={Clock3} label="Interview Duration" value="18 min" />
                <MetricTile icon={Code2} label="Challenge Solved" value="Two Sum" />
                <MetricTile icon={Bot} label="AI Confidence" value="Hire signal: Moderate-High" />
                <MetricTile icon={RotateCcw} label="Recommended Next Step" value="Run one more timed round" />
              </CardContent>
            </Card>
          </section>
        </div>
      </main>
    </div>
  )
}

function ScoreCard({
  icon: Icon,
  label,
  tone,
  value,
}: {
  icon: typeof TrendingUp
  label: string
  tone: string
  value: string
}) {
  return (
    <div className="rounded-[1.5rem] border border-slate-200/80 bg-slate-50/80 p-5">
      <div className="mb-4 flex size-11 items-center justify-center rounded-2xl bg-white text-slate-700 shadow-sm">
        <Icon className="size-5" />
      </div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-3xl font-black tracking-[-0.05em] ${tone}`}>{value}</p>
    </div>
  )
}

function InsightRow({
  icon: Icon,
  text,
  tone,
}: {
  icon: typeof Sparkles
  text: string
  tone: 'blue' | 'emerald'
}) {
  const palette =
    tone === 'emerald'
      ? 'border-emerald-100 bg-emerald-50/70 text-emerald-600'
      : 'border-blue-100 bg-blue-50/70 text-blue-600'

  return (
    <div className="flex items-start gap-4 rounded-[1.4rem] border border-slate-200/80 bg-slate-50/70 p-5">
      <div className={`flex size-11 shrink-0 items-center justify-center rounded-2xl border ${palette}`}>
        <Icon className="size-5" />
      </div>
      <p className="text-sm leading-7 text-slate-700">{text}</p>
    </div>
  )
}

function MetricTile({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Clock3
  label: string
  value: string
}) {
  return (
    <div className="rounded-[1.5rem] border border-white/15 bg-white/10 p-5 backdrop-blur">
      <div className="mb-3 flex size-10 items-center justify-center rounded-2xl bg-white/10 text-white">
        <Icon className="size-5" />
      </div>
      <p className="text-sm text-blue-50/88">{label}</p>
      <p className="mt-1 text-xl font-bold tracking-[-0.03em] text-white">{value}</p>
    </div>
  )
}

function ActionButton({
  label,
  onClick,
  variant,
}: {
  label: string
  onClick: () => void
  variant: 'primary' | 'secondary'
}) {
  return (
    <Button
      className={
        variant === 'primary'
          ? 'h-12 w-full rounded-2xl bg-white text-base font-semibold text-blue-700 hover:bg-blue-50'
          : 'h-12 w-full rounded-2xl border border-white/20 bg-white/10 text-base font-semibold text-white hover:bg-white/16'
      }
      onClick={onClick}
      variant={variant === 'primary' ? 'default' : 'outline'}
    >
      {label}
    </Button>
  )
}
