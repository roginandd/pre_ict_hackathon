import { BriefcaseBusiness, LogOut, Sparkles, UserRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { APP_ROUTES } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { useAuth } from '@/features/auth/auth-context'

const navItems = [
  { label: 'Jobs', to: APP_ROUTES.dashboard },
  { label: 'Applied Jobs', to: `${APP_ROUTES.dashboard}#applied-jobs` },
  { label: 'Roadmap', to: APP_ROUTES.roadmap },
] as const

export function AuthenticatedNavbar() {
  const { logout, user } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false)
  const location = useLocation()
  const menuRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    setIsMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!isMenuOpen) {
      return
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (menuRef.current?.contains(event.target as Node)) {
        return
      }

      setIsMenuOpen(false)
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
      }
    }

    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleEscape)

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleEscape)
    }
  }, [isMenuOpen])

  const handleViewProfile = () => {
    setIsMenuOpen(false)
    navigate(APP_ROUTES.profile)
  }

  const handleNavigation = (target: string) => {
    const [, hash = ''] = target.split('#')
    navigate(target)

    if (hash) {
      window.requestAnimationFrame(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
      return
    }

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleLogout = async () => {
    setIsLoggingOut(true)

    try {
      await logout()
    } finally {
      setIsLogoutDialogOpen(false)
      navigate(APP_ROUTES.login, { replace: true })
      setIsLoggingOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-40 px-2 py-3 md:px-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-[1.45rem] border border-border/60 bg-white/88 px-4 py-3 shadow-[0_20px_46px_-28px_rgba(44,87,164,0.22)] backdrop-blur-xl md:px-6">
        <Link className="flex items-center gap-3 text-slate-900" to="/">
          <span className="flex size-9 items-center justify-center rounded-xl border border-primary/12 bg-primary/8 text-primary">
            <Sparkles className="size-4" />
          </span>
          <div className="flex flex-col gap-0.5">
            <span className="text-2xl font-semibold tracking-tight">InterviewAI</span>
            <span className="text-xs text-slate-500">
              {user?.displayName || user?.email || 'Authenticated session'}
            </span>
          </div>
        </Link>

        <nav aria-label="Authenticated navigation" className="flex flex-wrap items-center justify-end gap-2 md:gap-3">
          {navItems.map((item) => (
            <button
              key={item.to}
              className={cn(
                'min-h-11 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 md:px-5 md:text-base',
                isActiveNavigationItem(location.pathname, location.hash, item.to)
                  ? 'bg-blue-600 text-white shadow-[0_14px_28px_-18px_rgba(37,99,235,0.75)] hover:bg-blue-500'
                  : 'text-slate-700 hover:bg-blue-100 hover:text-slate-950'
              )}
              onClick={() => handleNavigation(item.to)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="relative" ref={menuRef}>
          <Button
            aria-expanded={isMenuOpen}
            aria-haspopup="menu"
            className="rounded-full border-blue-200/70 bg-white/95 text-slate-700 hover:bg-blue-50"
            onClick={() => setIsMenuOpen((open) => !open)}
            size="icon-lg"
            variant="outline"
          >
            <UserRound />
            <span className="sr-only">Open profile menu</span>
          </Button>

          {isMenuOpen ? (
            <div
              aria-label="Profile menu"
              className="absolute right-0 top-[calc(100%+0.65rem)] z-50 w-52 rounded-2xl border border-border/70 bg-white/97 p-1.5 shadow-[0_20px_40px_-22px_rgba(15,23,42,0.38)] backdrop-blur"
              role="menu"
            >
              <button
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-blue-50 hover:text-slate-950"
                onClick={handleViewProfile}
                role="menuitem"
                type="button"
              >
                <BriefcaseBusiness className="size-4" />
                View profile
              </button>

              <button
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-70"
                disabled={isLoggingOut}
                onClick={() => {
                  setIsMenuOpen(false)
                  setIsLogoutDialogOpen(true)
                }}
                role="menuitem"
                type="button"
              >
                <LogOut className="size-4" />
                {isLoggingOut ? 'Logging out...' : 'Logout'}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <Dialog
        description="This clears the current frontend token and ends the backend session."
        footer={
          <>
            <Button onClick={() => setIsLogoutDialogOpen(false)} variant="outline">
              Cancel
            </Button>
            <Button disabled={isLoggingOut} onClick={() => void handleLogout()}>
              {isLoggingOut ? 'Logging out…' : 'Logout'}
            </Button>
          </>
        }
        onClose={() => setIsLogoutDialogOpen(false)}
        open={isLogoutDialogOpen}
        title="Logout?"
      >
        <p className="text-sm leading-7 text-slate-600">
          You will need to authenticate again before calling protected backend routes.
        </p>
      </Dialog>
    </header>
  )
}

function isActiveNavigationItem(pathname: string, hash: string, target: string) {
  const [targetPathname, targetHash = ''] = target.split('#')

  if (targetHash) {
    return pathname === targetPathname && hash === `#${targetHash}`
  }

  return pathname === targetPathname && hash !== '#applied-jobs'
}
