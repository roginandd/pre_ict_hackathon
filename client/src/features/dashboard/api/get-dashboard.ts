import { apiClient } from '@/lib/axios'
import { env } from '@/lib/env'
import type { ApiResponse } from '@/types/api'
import type { DashboardData } from '../types'

const mockDashboard: DashboardData = {
  recentActivity: [
    {
      action: 'Created project board',
      actor: 'Team Lead',
      id: 'activity-1',
      subject: 'Sprint planning',
      timestamp: '2026-04-18T09:00:00.000Z',
    },
    {
      action: 'Invited reviewers',
      actor: 'Product Owner',
      id: 'activity-2',
      subject: 'Prototype review',
      timestamp: '2026-04-19T12:30:00.000Z',
    },
    {
      action: 'Submitted build',
      actor: 'Frontend Team',
      id: 'activity-3',
      subject: 'Vite client scaffold',
      timestamp: '2026-04-20T07:45:00.000Z',
    },
  ],
  stats: [
    {
      label: 'Active users',
      trend: '+12% from last week',
      value: 1240,
    },
    {
      label: 'Open tasks',
      trend: '18 ready to pick up',
      value: 42,
    },
    {
      label: 'Deployments',
      trend: '4 successful today',
      value: 16,
    },
  ],
}

export async function getDashboard(): Promise<DashboardData> {
  if (!env.apiBaseUrl) {
    await new Promise((resolve) => window.setTimeout(resolve, 350))
    return mockDashboard
  }

  const response = await apiClient.get<ApiResponse<DashboardData>>('/dashboard')
  return response.data.data
}
