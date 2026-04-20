import { formatNumber } from '@/lib/utils'
import type { StatCardData } from '../types'

interface StatsCardProps {
  stat: StatCardData
}

export function StatsCard({ stat }: StatsCardProps) {
  return (
    <article className="stat-card panel panel--padded">
      <span className="stat-card__label">{stat.label}</span>
      <strong className="stat-card__value">{formatNumber(stat.value)}</strong>
      <span className="stat-card__trend">{stat.trend}</span>
    </article>
  )
}
