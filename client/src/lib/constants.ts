import type { NavigationItem } from '@/types/common'

export const APP_NAME = 'Pre-ICT Hackathon'
export const MOBILE_BREAKPOINT = 768

export const APP_ROUTES = {
  dashboard: '/dashboard',
  interviewAnalysis: '/interview-analysis',
  login: '/login',
  mockInterview: '/mock-interview',
  onboard: '/onboard',
  profile: '/profile',
  roadmap: '/roadmap',
} as const

export const STORAGE_KEYS = {
  accessToken: 'pre-ict/access-token',
  finalDecisionDraft: 'pre-ict/final-decision-draft',
  roadmapChecklist: 'pre-ict/roadmap-checklist',
  startedInterviews: 'pre-ict/started-interviews',
} as const

export const PRIMARY_NAVIGATION: NavigationItem[] = [
  { href: APP_ROUTES.login, label: 'Login' },
]
