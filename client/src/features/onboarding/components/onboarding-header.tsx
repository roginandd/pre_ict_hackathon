import { CircleHelp } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { APP_ROUTES } from '@/lib/constants'

export function OnboardingHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-6 py-4 md:px-8">
        <Link className="text-2xl font-bold tracking-[-0.05em] text-slate-950" to="/">
          InterviewAI
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <Link className="text-base text-slate-600 transition-colors hover:text-primary" to="/#features">
            How it Works
          </Link>
          <Link className="text-base text-slate-600 transition-colors hover:text-primary" to="/#about">
            Resources
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Button
            aria-label="Help"
            className="rounded-full text-slate-600 hover:bg-slate-50 hover:text-slate-950"
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            <CircleHelp data-icon="inline-start" />
          </Button>
          <Button
            asChild
            className="rounded-xl px-4 text-sm font-semibold text-primary hover:bg-slate-50 hover:text-primary"
            size="sm"
            variant="ghost"
          >
            <Link to={APP_ROUTES.login}>Save &amp; Exit</Link>
          </Button>
        </div>
      </div>
    </header>
  )
}
