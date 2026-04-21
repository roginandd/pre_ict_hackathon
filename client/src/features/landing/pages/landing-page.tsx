import {
  ArrowRight,
  BarChart3,
  Brain,
  CircleHelp,
  Clock3,
  Globe,
  LockKeyhole,
  Sparkles,
  Upload,
} from "lucide-react"
import { Link } from "react-router-dom"

import heroImage from "@/assets/hero.png"
import { LandingNavbar } from "@/components/shared/landing-navbar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { APP_ROUTES } from "@/lib/constants"
import LiquidEther from "@/components/LiquidEther"

const steps = [
  {
    description:
      "Our AI analyzes your experience, skills, and the target job description to tailor the interview experience specifically for you.",
    icon: Upload,
    step: "1",
    title: "Upload Resume",
  },
  {
    description:
      "Engage in a realistic, voice-enabled or text-based interview with an AI agent that adapts its questioning based on your responses.",
    icon: Brain,
    step: "2",
    title: "AI Simulation",
  },
  {
    description:
      "Receive a detailed breakdown of your performance, including sentiment analysis, clarity scores, and specific areas for improvement.",
    icon: BarChart3,
    step: "3",
    title: "Get Feedback",
  },
] as const

const footerColumns = [
  {
    links: ["Careers", "Contact Us", "Community"],
    title: "Company",
  },
  {
    links: ["Documentation", "Pricing", "Privacy Policy"],
    title: "Product",
  },
  {
    links: ["Terms of Service", "Cookie Policy"],
    title: "Legal",
  },
] as const

export function LandingPage() {
  return (
    <div className="relative isolate overflow-x-hidden bg-background text-foreground">
      <div className="pointer-events-none absolute inset-0 -z-20 bg-[linear-gradient(180deg,#f6f8ff_0%,#f2f5ff_34%,#ffffff_35%,#ffffff_59%,#eef2ff_60%,#eef2ff_84%,#f9fbff_85%,#f9fbff_100%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-55">
        <LiquidEther
          autoDemo
          autoIntensity={1.8}
          autoRampDuration={0.6}
          autoResumeDelay={3000}
          autoSpeed={0.45}
          colors={["#dbeafe", "#93c5fd", "#2563eb"]}
          cursorSize={100}
          isBounce={false}
          isViscous
          iterationsPoisson={32}
          iterationsViscous={32}
          mouseForce={20}
          resolution={0.5}
          takeoverDuration={0.25}
          viscous={30}
        />
      </div>

      <LandingNavbar />

      <main>
        <section className="flex min-h-[calc(100svh-5.5rem)] items-center px-5 pb-16 pt-10 md:min-h-[calc(100svh-6rem)] md:px-8 md:pb-20 md:pt-12">
          <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
            <Badge
              className="rounded-full border border-primary/15 bg-primary/6 px-4 py-1.5 text-[0.55rem] font-semibold uppercase tracking-[0.22em] text-primary"
              variant="outline"
            >
              Powered by advanced generative AI
            </Badge>

            <h1 className="mt-8 max-w-4xl text-4xl font-black leading-[1.08] tracking-[-0.05em] text-slate-900 md:text-6xl">
              Beyond <span className="text-primary">Job Matching</span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-500 md:text-lg">
              Where every skill finds its place
            </p>

            <Card className="mt-11 w-full max-w-3xl rounded-[1.7rem] border-white/70 bg-white/72 shadow-[0_22px_70px_-34px_rgba(55,104,191,0.28)] backdrop-blur-xl">
              <CardContent className="grid items-center gap-6 p-6 md:grid-cols-[1fr_300px] md:p-7">
                <div className="text-left">
                  <CardTitle className="text-2xl tracking-tight text-slate-900">
                    Ready to start?
                  </CardTitle>
                  <CardDescription className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                    Join 10,000+ professionals landing their dream jobs.
                  </CardDescription>
                </div>

                <div className="flex flex-col gap-3">
                  <Button
                    asChild
                    className="group h-12 rounded-xl border border-primary/10 bg-primary px-6 text-base font-bold !text-white shadow-[0_18px_34px_-20px_rgba(37,99,235,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/92 hover:!text-white focus-visible:!text-white focus-visible:ring-primary/25"
                    size="lg"
                    variant="unstyled"
                  >
                    <Link to={APP_ROUTES.login} className="flex items-center gap-2">
                      Start Free Simulation
                      <ArrowRight 
                        data-icon="inline-end" 
                        className="transition-transform duration-200 group-hover:translate-x-1"
                      />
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

        <section className="scroll-mt-28 bg-white px-5 py-16 md:px-8 md:py-20" id="features">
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
                  className="relative rounded-[1.35rem] border-border/80 bg-white shadow-[0_10px_22px_-18px_rgba(17,28,45,0.18)]"
                >
                  <span className="absolute -right-1 -top-2 flex size-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground shadow-lg">
                    {step}
                  </span>
                  <CardHeader className="items-center gap-5 px-8 pt-8 text-center">
                    <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/8 text-primary">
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

        <section className="scroll-mt-28 bg-[linear-gradient(180deg,#eef5ff_0%,#f7faff_100%)] px-5 py-12 md:px-8 md:py-14" id="about">
          <div className="mx-auto grid max-w-7xl gap-5 md:grid-cols-4 md:grid-rows-2">
            <Card className="rounded-[1.5rem] border-border/80 bg-white md:col-span-2 md:row-span-2">
              <CardHeader className="gap-4 px-8 pt-8">
                <Badge className="w-fit rounded-full bg-primary/8 px-3 py-1 text-[0.6rem] uppercase tracking-[0.16em] text-primary" variant="muted">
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
                    alt="Concordia analytics dashboard"
                    className="h-44 w-full object-cover object-center md:h-52"
                    src={heroImage}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-[1.5rem] border-transparent bg-[linear-gradient(135deg,#3b82f6,#2563eb)] text-white shadow-[0_28px_50px_-34px_rgba(20,74,170,0.5)] md:col-span-2">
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

            <Card className="rounded-[1.5rem] border-border/80 bg-white">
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

            <Card className="rounded-[1.5rem] border-border/80 bg-white">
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
      </main>

      <footer className="bg-[linear-gradient(180deg,#f9fbff_0%,#f3f8ff_100%)] px-5 py-14 md:px-8 md:py-16" id="pricing">
        <div className="mx-auto max-w-7xl">
          <Separator className="mb-12 bg-border/70" />
          <div className="grid gap-10 md:grid-cols-[1.6fr_repeat(3,1fr)]">
            <div className="max-w-xs">
              <h3 className="text-lg font-bold tracking-tight text-slate-900">Concordia</h3>
              <p className="mt-4 text-sm leading-6 text-slate-500">
                Elevating interview preparation through the power of clarity and artificial
                intelligence.
              </p>
              <div className="mt-5 flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                  <Sparkles className="size-4" />
                </span>
                <span className="flex size-8 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                  <CircleHelp className="size-4" />
                </span>
              </div>
            </div>

            {footerColumns.map((column) => (
              <div key={column.title} className="flex flex-col gap-3">
                <h4 className="text-sm font-semibold text-slate-900">{column.title}</h4>
                {column.links.map((link) => (
                  <span key={link} className="text-sm text-slate-500">
                    {link}
                  </span>
                ))}
              </div>
            ))}
          </div>

          <Separator className="my-10 bg-border/70" />
          <p className="text-center text-xs text-slate-400">
            © 2024 Concordia. Clarity through Expansiveness.
          </p>
        </div>
      </footer>
    </div>
  )
}
