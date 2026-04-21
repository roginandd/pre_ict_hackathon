import { Separator } from '@/components/ui/separator'

export function OnboardingTrustStrip() {
  return (
    <div className="mt-16 flex w-full max-w-md items-center gap-4 text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-slate-400">
      <Separator className="w-auto min-w-0 bg-slate-200" />
      <span className="shrink-0">Trusted by 50k+ job seekers</span>
      <Separator className="w-auto min-w-0 bg-slate-200" />
    </div>
  )
}
