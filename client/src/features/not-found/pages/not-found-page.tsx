import { ArrowLeft, Compass, Home, Search } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

import { AuthenticatedNavbar } from '@/components/shared/authenticated-navbar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { APP_ROUTES } from '@/lib/constants'

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f6f9ff_0%,#edf3ff_45%,#fbfcff_100%)]">
      <AuthenticatedNavbar />

      <main className="relative overflow-hidden px-6 pb-10 pt-6 md:px-8 lg:px-10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(circle_at_top,#dce9ff_0%,rgba(220,233,255,0.38)_40%,transparent_76%)]" />
        <div className="pointer-events-none absolute -left-24 top-24 size-72 rounded-full bg-blue-100/70 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 bottom-12 size-80 rounded-full bg-sky-100/60 blur-3xl" />

        <div className="relative mx-auto grid w-full max-w-7xl gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.8fr)]">
          <section className="rounded-[2rem] border border-white/70 bg-white/90 p-8 shadow-[0_30px_90px_-46px_rgba(37,99,235,0.24)] backdrop-blur-xl md:p-10">
            <div className="flex flex-wrap items-center gap-3">
              <Badge className="rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-blue-700">
                Route not found
              </Badge>
              <Badge className="rounded-full bg-slate-900 px-4 py-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-white">
                Error 404
              </Badge>
            </div>

            <div className="mt-8 max-w-4xl space-y-5">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
                Wrong turn
              </p>
              <h1 className="text-5xl font-black tracking-[-0.07em] text-slate-950 md:text-6xl">
                This page doesn’t exist in your interview flow.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-600">
                The link may be outdated, incomplete, or typed incorrectly. Jump back to a working
                section and continue from there.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap gap-3">
              <Button asChild className="h-12 rounded-2xl px-5 text-base font-semibold">
                <Link to={APP_ROUTES.dashboard}>
                  <Home data-icon="inline-start" />
                  Go To Dashboard
                </Link>
              </Button>
              <Button
                className="h-12 rounded-2xl border border-blue-200 bg-white text-base font-semibold text-blue-700 hover:bg-blue-50"
                onClick={() => navigate(-1)}
                variant="outline"
              >
                <ArrowLeft data-icon="inline-start" />
                Go Back
              </Button>
            </div>
          </section>

          <section className="rounded-[2rem] border-transparent bg-linear-to-br from-slate-950 via-slate-900 to-blue-900 p-8 text-white shadow-[0_30px_90px_-40px_rgba(15,23,42,0.68)]">
            <div className="space-y-6">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-white/10 text-blue-200">
                <Compass className="size-7" />
              </div>
              <div className="space-y-3">
                <h2 className="text-3xl font-black tracking-[-0.05em]">Quick recovery</h2>
                <p className="text-sm leading-7 text-slate-300">
                  Start from one of the known sections below instead of trying to reload the missing route.
                </p>
              </div>
              <div className="grid gap-3">
                <ShortcutCard
                  description="Browse matched roles and restart your job search flow."
                  icon={Search}
                  to={APP_ROUTES.dashboard}
                  title="Jobs dashboard"
                />
                <ShortcutCard
                  description="Return to your personalized preparation roadmap."
                  icon={Compass}
                  to={APP_ROUTES.roadmap}
                  title="Roadmap"
                />
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

function ShortcutCard({
  description,
  icon: Icon,
  title,
  to,
}: {
  description: string
  icon: typeof Search
  title: string
  to: string
}) {
  return (
    <Link
      className="rounded-[1.5rem] border border-white/12 bg-white/8 p-5 transition-colors hover:bg-white/12"
      to={to}
    >
      <div className="flex items-start gap-4">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-white/10 text-blue-100">
          <Icon className="size-5" />
        </span>
        <div className="space-y-1">
          <p className="text-lg font-bold tracking-[-0.03em] text-white">{title}</p>
          <p className="text-sm leading-7 text-slate-300">{description}</p>
        </div>
      </div>
    </Link>
  )
}
