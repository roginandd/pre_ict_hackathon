import { useState } from 'react'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { APP_ROUTES } from '@/lib/constants'
import type { Nullable } from '@/types/common'
import { useLogin } from '../hooks/use-login'

export function LoginForm() {
  const { error, status, startLogin } = useLogin()
  const navigate = useNavigate()
  const [formMessage, setFormMessage] = useState<Nullable<string>>(null)
  const isLoading = status === 'loading'
  const feedbackMessage = error ?? formMessage

  const handleLoginClick = () => {
    setFormMessage(null)
    navigate(APP_ROUTES.onboarding)
  }

  const handleGoogleLogin = () => {
    setFormMessage(null)
    startLogin()
  }

  return (
    <Card className="border-white/70 bg-white/88 shadow-[0_32px_90px_-40px_rgba(37,99,235,0.35)] backdrop-blur-xl">
      <CardHeader className="gap-4 px-8 pt-8 text-center md:px-10 md:pt-10">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-blue-50 text-primary">
          <Sparkles size={18} />
        </div>
        <div className="flex flex-col gap-2">
          <CardTitle className="text-[2rem] font-semibold tracking-[-0.04em] text-slate-900">
            Welcome back
          </CardTitle>
          <CardDescription className="mx-auto max-w-sm text-base leading-7 text-slate-500">
            Elevate your interview game with calm, AI-guided practice and clear next steps.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="px-8 pb-8 md:px-10 md:pb-10">
        <form className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="px-1 text-sm font-medium text-slate-800" htmlFor="email">
              Email Address
            </label>
            <Input
              autoComplete="email"
              className="h-14 rounded-xl px-5 text-base shadow-none"
              id="email"
              placeholder="name@company.com"
              type="email"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-4 px-1">
              <label className="text-sm font-medium text-slate-800" htmlFor="password">
                Password
              </label>
              <Link className="text-sm font-medium text-primary transition-colors hover:text-slate-950" to="/">
                Forgot Password?
              </Link>
            </div>
            <Input
              autoComplete="current-password"
              className="h-14 rounded-xl px-5 text-base shadow-none"
              id="password"
              placeholder="••••••••"
              type="password"
            />
          </div>

          <Button className="h-14 w-full rounded-xl text-base font-semibold shadow-[0_24px_50px_-30px_rgba(37,99,235,0.8)]" onClick={handleLoginClick} size="lg" type="button">
            Login
            <ArrowRight data-icon="inline-end" />
          </Button>

          {feedbackMessage ? (
            <p aria-live="polite" className="text-center text-sm text-rose-600">
              {feedbackMessage}
            </p>
          ) : null}
        </form>

        <div className="my-8 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4">
          <Separator className="w-auto min-w-0 bg-slate-200" />
          <span className="text-center text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">
            Or continue with
          </span>
          <Separator className="w-auto min-w-0 bg-slate-200" />
        </div>

        <div className="grid grid-cols-1 gap-3">
          <Button
            className="h-12 rounded-xl border-slate-200 bg-white/90 text-slate-700 shadow-none hover:bg-slate-100"
            disabled={isLoading}
            onClick={handleGoogleLogin}
            type="button"
            variant="outline"
          >
            <GoogleMark />
            {isLoading ? 'Redirecting...' : 'Google'}
          </Button>

          
        </div>

        <p className="mt-10 text-center text-sm text-slate-500">
          Don&apos;t have an account?{' '}
          <Link className="font-semibold text-primary transition-colors hover:text-slate-950" to={APP_ROUTES.login}>
            Sign up
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}

function GoogleMark() {
  return (
    <svg
      aria-hidden="true"
      data-icon="inline-start"
      fill="none"
      height="18"
      viewBox="0 0 18 18"
      width="18"
    >
      <path
        d="M16.2 9.20455C16.2 8.61818 16.1455 8.06364 16.0455 7.53182H9V10.4182H13.0273C12.8545 11.35 12.3227 12.1364 11.5227 12.6682V14.5409H13.9364C15.35 13.2409 16.2 11.3273 16.2 9.20455Z"
        fill="#4285F4"
      />
      <path
        d="M9 16.5C11.0227 16.5 12.7182 15.8318 13.9364 14.5409L11.5227 12.6682C10.8545 13.1136 10 13.3773 9 13.3773C7.05 13.3773 5.39545 12.0591 4.80909 10.2864H2.31364V12.2182C3.52273 14.6227 6.00909 16.5 9 16.5Z"
        fill="#34A853"
      />
      <path
        d="M4.80909 10.2864C4.66364 9.84091 4.58182 9.36364 4.58182 8.87273C4.58182 8.38182 4.66364 7.90455 4.80909 7.45909V5.52727H2.31364C1.81818 6.51818 1.53636 7.63636 1.53636 8.87273C1.53636 10.1091 1.81818 11.2273 2.31364 12.2182L4.80909 10.2864Z"
        fill="#FBBC05"
      />
      <path
        d="M9 4.36818C10.0909 4.36818 11.0727 4.74545 11.8409 5.47727L13.9909 3.32727C12.7136 2.13636 11.0182 1.40909 9 1.40909C6.00909 1.40909 3.52273 3.28636 2.31364 5.52727L4.80909 7.45909C5.39545 5.68636 7.05 4.36818 9 4.36818Z"
        fill="#EA4335"
      />
    </svg>
  )
}
