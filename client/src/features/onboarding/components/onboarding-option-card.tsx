import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import type { OnboardingOption } from '@/features/onboarding/lib/onboarding-content'

interface OnboardingOptionCardProps {
  option: OnboardingOption
}

export function OnboardingOptionCard({ option }: OnboardingOptionCardProps) {
  const { accentBar, cta, description, icon: Icon, tint, title, to } = option

  return (
    <Link className="group block" to={to}>
      <Card className="h-full rounded-[1.65rem] border-slate-200/75 bg-white/72 shadow-[0_24px_60px_-36px_rgba(37,99,235,0.16)] backdrop-blur-xl transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/30 group-hover:shadow-[0_32px_80px_-42px_rgba(37,99,235,0.25)]">
        <CardHeader className="gap-6 px-10 pt-10">
          <div className={`flex size-16 items-center justify-center rounded-3xl ${tint} transition-colors duration-300 group-hover:bg-primary/12`}>
            <Icon size={30} />
          </div>

          <div className="flex flex-col gap-2 text-left">
            <CardTitle className="text-[2rem] font-semibold tracking-[-0.04em] text-slate-950">
              {title}
            </CardTitle>
            <CardDescription className="text-lg text-slate-600">{description}</CardDescription>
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
  )
}
