import type { LucideIcon } from 'lucide-react'

export interface StatCardProps {
  label: string
  value: string
  change?: string
  positive?: boolean
  icon: LucideIcon
  tone?: 'blue' | 'cyan' | 'green' | 'amber'
}
