import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

interface StatsCardProps {
  label: string
  value: string | number
  change?: string
  changeType?: 'up' | 'down' | 'neutral'
  icon: LucideIcon
  iconColor?: string
}

export default function StatsCard({ label, value, change, changeType, icon: Icon, iconColor }: StatsCardProps) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
          {change && (
            <div className="flex items-center gap-1">
              {changeType === 'up' && (
                <span className="text-xs font-medium text-green-600 dark:text-green-400">↑</span>
              )}
              {changeType === 'down' && (
                <span className="text-xs font-medium text-red-600 dark:text-red-400">↓</span>
              )}
              <span
                className={cn(
                  'text-xs font-medium',
                  changeType === 'up' && 'text-green-600 dark:text-green-400',
                  changeType === 'down' && 'text-red-600 dark:text-red-400',
                  changeType === 'neutral' && 'text-muted-foreground'
                )}
              >
                {change}
              </span>
            </div>
          )}
        </div>
        <div
          className="flex h-10 w-10 items-center justify-center rounded-lg"
          style={{ backgroundColor: iconColor ? `${iconColor}15` : undefined }}
        >
          <Icon className="h-5 w-5" style={{ color: iconColor ?? undefined }} />
        </div>
      </div>
    </div>
  )
}
