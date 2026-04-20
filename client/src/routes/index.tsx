import { Navigate, type RouteObject } from 'react-router-dom'
import { AppLayout } from '@/app/layouts/app-layout'
import { DashboardPage } from '@/features/dashboard/pages/dashboard-page'
import { LoginPage } from '@/features/auth/pages/login-page'
import { APP_ROUTES } from '@/lib/constants'

export const appRoutes: RouteObject[] = [
  {
    element: <AppLayout />,
    path: '/',
    children: [
      {
        element: <Navigate replace to={APP_ROUTES.dashboard} />,
        index: true,
      },
      {
        element: <LoginPage />,
        path: 'login',
      },
      {
        element: <DashboardPage />,
        path: 'dashboard',
      },
      {
        element: <Navigate replace to={APP_ROUTES.dashboard} />,
        path: '*',
      },
    ],
  },
]
