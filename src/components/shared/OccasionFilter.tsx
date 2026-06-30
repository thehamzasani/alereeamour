'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Heart, Star, Users, Cake, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { OCCASIONS } from '@/constants'

const iconMap: Record<string, React.ElementType> = {
  Heart,
  Star,
  Users,
  Cake,
  Sparkles,
}

interface OccasionFilterProps {
  className?: string
}

export default function OccasionFilter({ className }: OccasionFilterProps) {
  const searchParams = useSearchParams()
  const activeOccasion = searchParams.get('occasion')

  return (
    <div className={cn('flex gap-3 overflow-x-auto pb-2', className)}>
      {OCCASIONS.map((occasion) => {
        const Icon = iconMap[occasion.icon]
        const isActive = activeOccasion === occasion.value
        return (
          <Link
            key={occasion.value}
            href={`/products?occasion=${occasion.value}`}
            className={cn(
              'flex shrink-0 flex-col items-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-medium transition-colors',
              isActive
                ? 'bg-brand text-white'
                : 'bg-card text-muted-foreground hover:bg-secondary hover:text-foreground'
            )}
          >
            {Icon && <Icon className="h-5 w-5" />}
            <span className="whitespace-nowrap">{occasion.label}</span>
          </Link>
        )
      })}
    </div>
  )
}
