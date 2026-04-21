import { CircleHelp, Sparkles } from "lucide-react"

import { Separator } from "@/components/ui/separator"

interface FooterColumn {
  links: string[]
  title: string
}

interface LandingFooterProps {
  columns: FooterColumn[]
}

export function LandingFooter({ columns }: LandingFooterProps) {
  return (
    <footer className="bg-[#f9fbff] px-5 py-14 md:px-8 md:py-16" id="pricing">
      <div className="mx-auto max-w-7xl">
        <Separator className="mb-12 bg-border/70" />
        <div className="grid gap-10 md:grid-cols-[1.6fr_repeat(3,1fr)]">
          <div className="max-w-xs">
            <h3 className="text-lg font-bold tracking-tight text-slate-900">InterviewAI</h3>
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

          {columns.map((column) => (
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
          © 2024 InterviewAI. Clarity through Expansiveness.
        </p>
      </div>
    </footer>
  )
}
