import { Sparkles } from 'lucide-react'

import { Badge } from '@/components/ui/badge'

export function OnboardingHero() {
  return (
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
        Get tailored interview prep by sharing your professional journey. Choose the method that
        fits your schedule.
      </p>
    </div>
  )
}
