import { Navigate, type RouteObject } from 'react-router-dom'
import { LoginPage } from '@/features/auth/pages/login-page'
import { LandingPage } from '@/features/landing/pages/landing-page'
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
    element: <main className="min-h-screen bg-background" />,
    path: APP_ROUTES.dashboard,
  },
  {
    element: <Navigate replace to={APP_ROUTES.login} />,
    path: '*',
  },
]
