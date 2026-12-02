import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import type { StatCardProps } from '../../interfaces/StatCard'

const toneColors = {
  blue: 'var(--color-primary)',
  cyan: 'var(--color-cyan)',
  green: 'var(--color-success)',
  amber: 'var(--color-warning)',
}

export function StatCard({ label, value, change, positive = true, icon: Icon, tone = 'blue' }: StatCardProps) {
  const Trend = positive ? ArrowUpRight : ArrowDownRight
  return (
    <article className="card stat-card">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon" style={{ color: toneColors[tone] }}><Icon size={18} /></span>
      </div>
      <div>
        <div className="stat-value">{value}</div>
        {change && <div className={`stat-change ${positive ? '' : 'negative'}`}><Trend size={13} /> {change}</div>}
      </div>
    </article>
  )
}
