import { type RouteObject } from 'react-router-dom'
import { LoginPage } from '@/features/auth/pages/login-page'
import { DashboardPage } from '@/features/dashboard/pages/dashboard-page'
import { NotFoundPage } from '@/features/not-found/pages/not-found-page'
import { InterviewAnalysisPage } from '@/features/interview-analysis/pages/interview-analysis-page'
import { LandingPage } from '@/features/landing/pages/landing-page'
import { MockInterviewPage } from '@/features/mock-interview/pages/mock-interview-page'
import { OnboardingPage } from '@/features/onboarding/pages/onboarding-page'
import { RoadmapPage } from '@/features/roadmap/pages/roadmap-page'
import { ProfilePage } from '@/features/users/pages/profile-page'
import { APP_ROUTES } from '@/lib/constants'

export const appRoutes: RouteObject[] = [
  {
    element: <LandingPage />,
    path: '/',
  },
  {
    element: <LoginPage />,
    path: APP_ROUTES.login,
  },
  {
    element: <OnboardingPage />,
    path: APP_ROUTES.onboard,
  },
  {
    element: <DashboardPage />,
    path: APP_ROUTES.dashboard,
  },
  {
    element: <InterviewAnalysisPage />,
    path: APP_ROUTES.interviewAnalysis,
  },
  {
    element: <MockInterviewPage />,
    path: APP_ROUTES.mockInterview,
  },
  {
    element: <RoadmapPage />,
    path: APP_ROUTES.roadmap,
  },
  {
    element: <ProfilePage />,
    path: APP_ROUTES.profile,
  },
  {
    element: <NotFoundPage />,
    path: '*',
  },
]
