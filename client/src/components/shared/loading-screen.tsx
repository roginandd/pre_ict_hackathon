import { Sparkles } from 'lucide-react'

import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'

interface LoadingScreenProps {
  description?: string
  title?: string
}

export function LoadingScreen({
  description = 'Preparing your interview workspace, syncing AI context, and loading the next screen.',
  title = 'Loading your session',
}: LoadingScreenProps) {
  return (
    <div className="relative grid min-h-screen overflow-hidden bg-[linear-gradient(180deg,#f6f9ff_0%,#edf3ff_45%,#fbfcff_100%)] px-6 py-10 text-slate-950">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(circle_at_top,#dbe9ff_0%,rgba(219,233,255,0.34)_40%,transparent_76%)]" />
      <div className="pointer-events-none absolute -left-20 top-24 size-72 rounded-full bg-blue-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-10 size-80 rounded-full bg-sky-100/60 blur-3xl" />

      <div className="relative mx-auto flex w-full max-w-5xl items-center">
        <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.85fr)]">
          <section className="rounded-[2rem] border border-white/70 bg-white/88 p-8 shadow-[0_30px_90px_-46px_rgba(37,99,235,0.24)] backdrop-blur-xl md:p-10">
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-[0_20px_34px_-24px_rgba(37,99,235,0.85)]">
                <Sparkles className="size-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-700">
                  InterviewAI
                </p>
                <p className="text-sm text-slate-500">Shared application loading state</p>
              </div>
            </div>

            <div className="mt-8 max-w-2xl space-y-4">
              <div className="flex items-center gap-3 text-blue-700">
                <Spinner className="text-blue-600" />
                <p className="text-sm font-semibold uppercase tracking-[0.18em]">Just a moment</p>
              </div>
              <h1 className="text-4xl font-black tracking-[-0.06em] text-slate-950 md:text-5xl">
                {title}
              </h1>
              <p className="max-w-xl text-base leading-8 text-slate-600">{description}</p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              <LoadingMetric label="AI context" value="Restoring" />
              <LoadingMetric label="Session data" value="Syncing" />
              <LoadingMetric label="UI shell" value="Rendering" />
            </div>
          </section>

          <section className="rounded-[2rem] border border-white/70 bg-white/76 p-6 shadow-[0_26px_80px_-48px_rgba(37,99,235,0.24)] backdrop-blur-xl">
            <div className="space-y-4">
              <Skeleton className="h-7 w-32 rounded-full" />
              <Skeleton className="h-14 w-11/12 rounded-[1.3rem]" />
              <Skeleton className="h-5 w-4/5 rounded-full" />
            </div>

            <div className="mt-8 space-y-4">
              <Skeleton className="h-28 w-full rounded-[1.6rem]" />
              <div className="grid grid-cols-2 gap-4">
                <Skeleton className="h-24 w-full rounded-[1.4rem]" />
                <Skeleton className="h-24 w-full rounded-[1.4rem]" />
              </div>
              <Skeleton className="h-40 w-full rounded-[1.8rem]" />
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

function LoadingMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.4rem] border border-slate-200/80 bg-slate-50/85 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-2 text-lg font-bold tracking-[-0.03em] text-slate-900">{value}</p>
    </div>
  )
}
