import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card"
import { APP_ROUTES } from "@/lib/constants"

export function HeroSection() {
  return (
    <section className="flex min-h-[calc(100svh-5.25rem)] items-center px-5 py-14 md:min-h-[calc(100svh-5.75rem)] md:px-8 md:py-20">
      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        <Badge
          className="rounded-full border border-primary/15 bg-primary/6 px-4 py-1.5 text-[0.55rem] font-semibold uppercase tracking-[0.22em] text-primary"
          variant="outline"
        >
          Powered by advanced generative AI
        </Badge>

        <h1 className="mt-8 max-w-4xl text-4xl font-black leading-[1.08] tracking-[-0.05em] text-slate-900 md:text-6xl">
          Master Your Next Career Move with <span className="text-primary">Precision AI</span>
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-7 text-slate-500 md:text-lg">
          Clarity through expansiveness. Experience a calm, focused environment designed to refine
          your interview skills through realistic simulations and expert feedback.
        </p>

        <Card className="mt-11 w-full max-w-3xl rounded-[1.7rem] border-white/70 bg-white/72 shadow-[0_22px_70px_-34px_rgba(55,104,191,0.28)] backdrop-blur-xl">
          <CardContent className="grid items-center gap-6 p-6 md:grid-cols-[1fr_300px] md:p-7">
            <div className="text-left">
              <CardTitle className="text-2xl tracking-tight text-slate-900">Ready to start?</CardTitle>
              <CardDescription className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                Join 10,000+ professionals landing their dream jobs.
              </CardDescription>
            </div>

            <div className="flex flex-col gap-3">
              <Button
                asChild
                className="h-12 rounded-xl bg-primary text-base font-bold text-white hover:bg-primary/92 hover:text-white"
                size="lg"
              >
                <Link to={APP_ROUTES.login}>
                  Start Free Simulation
                  <ArrowRight data-icon="inline-end" />
                </Link>
              </Button>
              <p className="text-center text-[0.62rem] uppercase tracking-[0.18em] text-slate-400">
                No credit card required
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
