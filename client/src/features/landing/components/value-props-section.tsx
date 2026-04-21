import { Clock3, Globe, LockKeyhole } from "lucide-react"

import heroImage from "@/assets/hero.png"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export function ValuePropsSection() {
  return (
    <section className="bg-[#eef2ff] px-5 py-12 md:px-8 md:py-14" id="about">
      <div className="mx-auto grid max-w-7xl gap-5 md:grid-cols-4 md:grid-rows-2">
        <Card className="rounded-[1.5rem] border-[#d4ddef] bg-white md:col-span-2 md:row-span-2">
          <CardHeader className="gap-4 px-8 pt-8">
            <Badge
              className="w-fit rounded-full bg-[#e8f0ff] px-3 py-1 text-[0.6rem] uppercase tracking-[0.16em] text-primary"
              variant="muted"
            >
              Real-time analysis
            </Badge>
            <div className="max-w-md">
              <CardTitle className="text-3xl font-semibold leading-tight tracking-[-0.04em] text-slate-900 md:text-[2.2rem]">
                Insightful Feedback Beyond Just Words
              </CardTitle>
              <CardDescription className="mt-4 text-base leading-7 text-slate-500">
                Our AI doesn&apos;t just listen to what you say. It understands how you say it,
                analyzing tone, confidence, and pacing.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="px-8 pb-8 pt-5">
            <div className="overflow-hidden rounded-xl border border-slate-900/10 bg-slate-900">
              <img
                alt="InterviewAI analytics dashboard"
                className="h-44 w-full object-cover object-center md:h-52"
                src={heroImage}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[1.5rem] border-transparent bg-[linear-gradient(135deg,#2d72dc,#2c6fd8)] text-white shadow-[0_28px_50px_-34px_rgba(20,74,170,0.65)] md:col-span-2">
          <CardHeader className="justify-center gap-4 px-8 py-8">
            <span className="flex size-12 items-center justify-center rounded-full bg-white/12">
              <Globe className="size-5" />
            </span>
            <div>
              <CardTitle className="text-2xl font-semibold tracking-[-0.03em]">
                Global Standard
              </CardTitle>
              <CardDescription className="mt-3 max-w-md text-sm leading-6 text-white/80">
                Practice for top tech giants and fortune 500 companies with our library of
                industry-standard question sets.
              </CardDescription>
            </div>
          </CardHeader>
        </Card>

        <Card className="rounded-[1.5rem] border-[#d4ddef] bg-white">
          <CardHeader className="items-center justify-center gap-4 px-6 py-8 text-center">
            <span className="flex size-10 items-center justify-center rounded-full bg-primary/8 text-primary">
              <LockKeyhole className="size-4" />
            </span>
            <div>
              <CardTitle className="text-lg font-semibold tracking-[-0.03em] text-slate-900">
                Secure & Private
              </CardTitle>
              <CardDescription className="mt-2 text-xs leading-5 text-slate-500">
                Your data and recordings are 100% encrypted.
              </CardDescription>
            </div>
          </CardHeader>
        </Card>

        <Card className="rounded-[1.5rem] border-[#d4ddef] bg-white">
          <CardHeader className="items-center justify-center gap-4 px-6 py-8 text-center">
            <span className="flex size-10 items-center justify-center rounded-full bg-primary/8 text-primary">
              <Clock3 className="size-4" />
            </span>
            <div>
              <CardTitle className="text-lg font-semibold tracking-[-0.03em] text-slate-900">
                24/7 Availability
              </CardTitle>
              <CardDescription className="mt-2 text-xs leading-5 text-slate-500">
                The AI is ready whenever you are. No scheduling required.
              </CardDescription>
            </div>
          </CardHeader>
        </Card>
      </div>
    </section>
  )
}
