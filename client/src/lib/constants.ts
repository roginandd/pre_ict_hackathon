import type { NavigationItem } from '@/types/common'

export const APP_NAME = 'Pre-ICT Hackathon'
export const MOBILE_BREAKPOINT = 768

export const APP_ROUTES = {
  dashboard: '/dashboard',
  login: '/login',
} as const

export const PRIMARY_NAVIGATION: NavigationItem[] = [
  { href: APP_ROUTES.dashboard, label: 'Dashboard' },
  { href: APP_ROUTES.login, label: 'Login' },
]
