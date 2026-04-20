import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { RecentActivity } from '../components/recent-activity'
import { StatsCard } from '../components/stats-card'
import { useDashboard } from '../hooks/use-dashboard'

export function DashboardPage() {
  const { data, error, status } = useDashboard()

  return (
    <section className="page">
      <PageHeader
        action={<Button variant="secondary">Export snapshot</Button>}
        description="A placeholder dashboard feature using a dedicated hook, typed API module, reusable cards, and a shared table."
        eyebrow="Dashboard Feature"
        title="Project overview"
      />

      {status === 'loading' ? (
        <EmptyState
          description="Fetching dashboard metrics and activity feed."
          title="Loading dashboard"
        />
      ) : null}

      {status === 'error' ? (
        <EmptyState description={error ?? 'Unknown error.'} title="Dashboard unavailable" />
      ) : null}

      {status === 'success' && data ? (
        <>
          <div className="stats-grid">
            {data.stats.map((stat) => (
              <StatsCard key={stat.label} stat={stat} />
            ))}
          </div>

          <RecentActivity items={data.recentActivity} />
        </>
      ) : null}
    </section>
  )
}
