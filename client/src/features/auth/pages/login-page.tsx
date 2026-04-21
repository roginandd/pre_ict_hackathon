import { Lightbulb, Sparkles } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { Badge } from '@/components/ui/badge'
import { LoadingState } from '@/components/ui/loading-state'
import { useAuth } from '@/features/auth/auth-context'
import { APP_ROUTES } from '@/lib/constants'
import { LoginForm } from '../components/login-form'

const footerLinks = ['Privacy Policy', 'Terms of Service', 'Help Center', 'Contact']

export function LoginPage() {
  const { completeOAuthLogin, isAuthenticated, isLoading, isReady, user } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    const accessToken = searchParams.get('accessToken')
    if (!accessToken) {
      return
    }

    void completeOAuthLogin(accessToken).then(() => {
      navigate(APP_ROUTES.dashboard, { replace: true })
    })
  }, [completeOAuthLogin, navigate, searchParams])

  useEffect(() => {
    if (!isReady || !isAuthenticated) {
      return
    }

    navigate(user?.applicantProfile ? APP_ROUTES.dashboard : APP_ROUTES.onboard, { replace: true })
  }, [isAuthenticated, isReady, navigate, user])

  if ((isLoading && !isReady) || searchParams.has('accessToken')) {
    return <LoadingState className="min-h-screen" label="Finishing secure sign-in" />
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#f3f6ff_0%,#eef3ff_36%,#f8fbff_100%)] text-slate-900">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-8rem] h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-blue-200/45 blur-[120px]" />
        <div className="absolute bottom-12 left-[-6rem] h-64 w-64 rounded-full bg-white/60 blur-[90px]" />
        <div className="absolute bottom-16 right-[-5rem] h-72 w-72 rounded-full bg-blue-100/55 blur-[110px]" />
      </div>

      <header className="mx-auto flex w-full max-w-[1600px] items-center justify-between px-6 py-6 md:px-10">
        <Link className="flex items-center gap-3 text-slate-900 transition-opacity hover:opacity-90" to="/">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-white/85 text-primary shadow-[0_12px_32px_-20px_rgba(37,99,235,0.5)]">
            <Sparkles size={18} />
          </span>
          <span className="text-[1.65rem] font-semibold tracking-tight">InterviewAI</span>
        </Link>

        <Link className="text-sm font-medium text-primary transition-colors hover:text-slate-950" to="/">
          Back to home
        </Link>
      </header>

      <main className="flex min-h-[calc(100svh-13rem)] items-center justify-center px-4 pb-12 pt-8 md:px-6">
        <div className="w-full max-w-md">
          <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
            <LoginForm />
          </div>

          <div className="mt-8 flex justify-center animate-in fade-in slide-in-from-bottom-6 duration-700 delay-150">
            <Badge
              className="rounded-full border-blue-200 bg-blue-50/90 px-4 py-2 text-xs font-medium text-blue-700 shadow-[0_12px_28px_-24px_rgba(37,99,235,0.7)] backdrop-blur"
              variant="outline"
            >
              <Lightbulb size={14} />
              AI Tip: Strong passwords include symbols and numbers.
            </Badge>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200/80 bg-white/38 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-6 py-8 text-sm text-slate-500 md:flex-row md:items-center md:justify-between md:px-10">
          <Link className="text-[1.65rem] font-semibold tracking-tight text-slate-900" to="/">
            InterviewAI
          </Link>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-6">
            {footerLinks.map((item) => (
              <Link key={item} className="transition-colors hover:text-primary" to="/">
                {item}
              </Link>
            ))}
          </nav>

          <p>© 2026 InterviewAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
