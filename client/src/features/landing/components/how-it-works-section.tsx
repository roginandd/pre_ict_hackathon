import type { LucideIcon } from "lucide-react"

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface StepItem {
  description: string
  icon: LucideIcon
  step: string
  title: string
}

interface HowItWorksSectionProps {
  steps: StepItem[]
}

export function HowItWorksSection({ steps }: HowItWorksSectionProps) {
  return (
    <section className="bg-white px-5 py-16 md:px-8 md:py-20" id="features">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-[-0.04em] text-slate-900 md:text-4xl">
            How it Works
          </h2>
          <div className="mx-auto mt-4 h-0.5 w-16 rounded-full bg-primary" />
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {steps.map(({ description, icon: Icon, step, title }) => (
            <Card
              key={title}
              className="relative rounded-[1.35rem] border-[#d4ddef] bg-white shadow-[0_10px_22px_-18px_rgba(17,28,45,0.18)]"
            >
              <span className="absolute -right-1 -top-2 flex size-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground shadow-lg">
                {step}
              </span>
              <CardHeader className="items-center gap-5 px-8 pt-8 text-center">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-[#dfe9ff] text-primary">
                  <Icon className="size-5" />
                </span>
                <div className="flex flex-col gap-3">
                  <CardTitle className="text-[1.7rem] font-semibold tracking-[-0.03em] text-slate-900">
                    {title}
                  </CardTitle>
                  <CardDescription className="text-sm leading-6 text-slate-500">
                    {description}
                  </CardDescription>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
