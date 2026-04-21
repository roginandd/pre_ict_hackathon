import {
  ArrowRight,
  CircleHelp,
  Edit3,
  FileUp,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { APP_ROUTES } from '@/lib/constants'

const footerLinks = [
  'Privacy Policy',
  'Terms of Service',
  'Contact Support',
] as const

const onboardingOptions = [
  {
    accentBar: 'w-1/3 bg-primary/25',
    cta: 'Let AI parse your details',
    description: 'Quickest - PDF/Docx',
    icon: FileUp,
    tint: 'bg-primary/7 text-primary',
    title: 'Upload Resume',
    to: `${APP_ROUTES.onboarding}?method=upload`,
  },
  {
    accentBar: 'w-full bg-primary/18',
    cta: 'Build from the ground up',
    description: 'Most Accurate - Step-by-step',
    icon: Edit3,
    tint: 'bg-secondary text-primary',
    title: 'Enter Manually',
    to: `${APP_ROUTES.onboarding}?method=manual`,
  },
] as const

export function OnboardingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-white text-slate-900">
      <div className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(circle_at_top_left,#ffffff_0%,#f6f9ff_32%,#edf3ff_72%,#e8efff_100%)]" />
      <div className="pointer-events-none absolute -right-[10%] top-20 -z-10 h-[32rem] w-[32rem] rounded-full bg-blue-100/65 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-20 -left-[8%] -z-10 h-[24rem] w-[24rem] rounded-full bg-indigo-50/80 blur-[110px]" />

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

      <main className="flex min-h-[calc(100svh-13rem)] flex-col items-center justify-center px-6 py-16 md:px-8 md:py-20">
        <div className="w-full max-w-4xl text-center">
          <Badge
            className="mb-5 rounded-full border-transparent bg-primary/8 px-4 py-1.5 text-sm font-medium text-primary"
            variant="secondary"
          >
            <Sparkles size={14} />
            Welcome back, Alex
          </Badge>

          <h1 className="mx-auto max-w-4xl text-5xl font-black leading-[1.08] tracking-[-0.06em] text-slate-950 md:text-7xl">
            How would you like to build your profile?
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-600 md:text-[1.35rem]">
            Get tailored interview prep by sharing your professional journey. Choose the method
            that fits your schedule.
          </p>
        </div>

        <div className="mt-14 grid w-full max-w-5xl gap-6 md:grid-cols-2">
          {onboardingOptions.map(({ accentBar, cta, description, icon: Icon, tint, title, to }) => (
            <Link key={title} className="group block" to={to}>
              <Card className="h-full rounded-[1.65rem] border-slate-200/75 bg-white/72 shadow-[0_24px_60px_-36px_rgba(37,99,235,0.16)] backdrop-blur-xl transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/30 group-hover:shadow-[0_32px_80px_-42px_rgba(37,99,235,0.25)]">
                <CardHeader className="gap-6 px-10 pt-10">
                  <div className={`flex size-16 items-center justify-center rounded-3xl ${tint} transition-colors duration-300 group-hover:bg-primary/12`}>
                    <Icon size={30} />
                  </div>

                  <div className="flex flex-col gap-2 text-left">
                    <CardTitle className="text-[2rem] font-semibold tracking-[-0.04em] text-slate-950">
                      {title}
                    </CardTitle>
                    <CardDescription className="text-lg text-slate-600">
                      {description}
                    </CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="px-10 pb-10">
                  <div className="flex items-center gap-3 text-base font-semibold text-primary">
                    <span>{cta}</span>
                    <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
                  </div>

                  <div className="mt-10 h-1 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${accentBar}`} />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="mt-16 flex w-full max-w-md items-center gap-4 text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-slate-400">
          <Separator className="w-auto min-w-0 bg-slate-200" />
          <span className="shrink-0">Trusted by 50k+ job seekers</span>
          <Separator className="w-auto min-w-0 bg-slate-200" />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50/90">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-8 py-12 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-2">
            <div className="text-2xl font-bold tracking-[-0.05em] text-slate-950">InterviewAI</div>
            <p className="text-sm text-slate-500">
              © 2024 InterviewAI. Precision Prep for Modern Careers.
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap justify-center gap-8">
            {footerLinks.map((item) => (
              <Link key={item} className="text-sm text-slate-500 transition-all hover:text-primary hover:underline" to="/">
                {item}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  )
}
