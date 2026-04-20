import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { EmptyState } from '@/components/shared/empty-state'
import { formatDate } from '@/lib/utils'
import type { ActivityItem } from '../types'

interface RecentActivityProps {
  items: ActivityItem[]
}

const columns: DataTableColumn<ActivityItem>[] = [
  {
    cell: (item) => item.action,
    header: 'Action',
    key: 'action',
  },
  {
    cell: (item) => item.subject,
    header: 'Subject',
    key: 'subject',
  },
  {
    cell: (item) => item.actor,
    header: 'Actor',
    key: 'actor',
  },
  {
    cell: (item) => formatDate(item.timestamp),
    header: 'Date',
    key: 'timestamp',
  },
]

export function RecentActivity({ items }: RecentActivityProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        description="No dashboard activity has been recorded yet."
        title="No activity yet"
      />
    )
  }

  return (
    <section className="panel panel--padded">
      <div className="panel__header">
        <h2 className="panel__title">Recent activity</h2>
        <p className="panel__description">A shared table component rendering feature-owned data.</p>
      </div>

      <DataTable columns={columns} rowKey={(item) => item.id} rows={items} />
    </section>
  )
}
