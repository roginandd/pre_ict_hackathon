import { Sparkles } from "lucide-react"
import { Link, useLocation } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { APP_ROUTES } from "@/lib/constants"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "#features", label: "Features" },
  { href: "#about", label: "About" },
] as const

export function LandingNavbar() {
  const location = useLocation()
  const activeHash = location.hash

  return (
    <header className="sticky top-0 z-50 px-2 py-3 md:px-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-[1.45rem] border border-border/60 bg-white/92 px-4 py-3 shadow-[0_20px_46px_-28px_rgba(37,99,235,0.18)] backdrop-blur-xl supports-[backdrop-filter]:bg-white/80 md:px-6">
        <Link className="flex items-center gap-3 text-slate-900" to="/">
          <span className="flex size-9 items-center justify-center rounded-xl border border-primary/12 bg-primary/8 text-primary">
            <Sparkles className="size-4" />
          </span>
          <span className="text-2xl font-semibold tracking-tight">Concordia</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-3 md:flex">
          {navItems.map(({ href, label }) => {
            const isActive = activeHash === href

            return (
              <a
                key={href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "rounded-full px-5 py-2 text-base font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25",
                  isActive
                    ? "bg-primary !text-white shadow-[0_14px_28px_-18px_rgba(37,99,235,0.55)] hover:bg-primary/92 hover:!text-white focus-visible:!text-white"
                    : "text-slate-700 hover:bg-primary/8 hover:text-slate-950"
                )}
                href={href}
              >
                {label}
              </a>
            )
          })}
        </nav>

        <Button
          asChild
          className="h-12 rounded-2xl border border-primary/10 bg-primary px-8 text-lg font-bold !text-white shadow-[0_18px_34px_-20px_rgba(37,99,235,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/92 hover:!text-white focus-visible:!text-white focus-visible:ring-primary/25"
          size="lg"
          variant="unstyled"
        >
          <Link to={APP_ROUTES.login}>Sign up</Link>
        </Button>
      </div>
    </header>
  )
}
