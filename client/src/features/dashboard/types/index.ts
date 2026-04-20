export interface StatCardData {
  label: string
  trend: string
  value: number
}

export interface ActivityItem {
  action: string
  actor: string
  id: string
  subject: string
  timestamp: string
}

export interface DashboardData {
  recentActivity: ActivityItem[]
  stats: StatCardData[]
}
