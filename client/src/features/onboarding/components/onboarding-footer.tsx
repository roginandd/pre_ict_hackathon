import { Link } from 'react-router-dom'

interface OnboardingFooterProps {
  links: readonly string[]
}

export function OnboardingFooter({ links }: OnboardingFooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-slate-50/90">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-8 py-12 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <div className="text-2xl font-bold tracking-[-0.05em] text-slate-950">InterviewAI</div>
          <p className="text-sm text-slate-500">
            © 2024 InterviewAI. Precision Prep for Modern Careers.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-8">
          {links.map((item) => (
            <Link key={item} className="text-sm text-slate-500 transition-all hover:text-primary hover:underline" to="/">
              {item}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  )
}
