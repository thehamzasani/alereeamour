'use client'

import { useState, useRef, useEffect } from 'react'
import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

const REVIEWS = [
  {
    name: 'Ayesha K.',
    product: 'His & Hers Bracelet Set',
    rating: 5,
    text: 'Absolutely love these! We wear them every day and get so many compliments. The engraving made it extra special.',
    avatar: 'AK',
    color: '#C2185B',
  },
  {
    name: 'Usman R.',
    product: 'Couple Ring Set',
    rating: 5,
    text: 'Perfect quality rings. The sizing guide was spot on. My fiancée cried when I gave them to her!',
    avatar: 'UR',
    color: '#D4AF37',
  },
  {
    name: 'Zara M.',
    product: 'Personalized Keychain Duo',
    rating: 4,
    text: 'Lovely little detail with our initials. Shipping was fast and the packaging was beautiful.',
    avatar: 'ZM',
    color: '#4CAF82',
  },
  {
    name: 'Hamza A.',
    product: 'Matching Silver Necklaces',
    rating: 5,
    text: 'Bought for our anniversary. She loved it. The quality exceeded expectations. Will buy again!',
    avatar: 'HA',
    color: '#7B1FA2',
  },
]

export default function ReviewsCarousel() {
  const [scrollPos, setScrollPos] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isPaused, setIsPaused] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (isPaused) return
    intervalRef.current = setInterval(() => {
      const container = containerRef.current
      if (!container) return
      const maxScroll = container.scrollWidth - container.clientWidth
      const next = scrollPos + container.clientWidth
      if (next >= maxScroll) {
        container.scrollTo({ left: 0, behavior: 'smooth' })
        setScrollPos(0)
      } else {
        container.scrollTo({ left: next, behavior: 'smooth' })
        setScrollPos(next)
      }
    }, 4000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [scrollPos, isPaused])

  const handleScroll = () => {
    const container = containerRef.current
    if (container) setScrollPos(container.scrollLeft)
  }

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onScroll={handleScroll}
      className="flex gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-4"
    >
      {REVIEWS.map((review, idx) => (
        <div
          key={idx}
          className="flex min-w-[300px] md:min-w-[380px] snap-start flex-col rounded-xl border bg-card p-6 shadow-sm"
        >
          <div className="mb-3 flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white"
              style={{ backgroundColor: review.color }}
            >
              {review.avatar}
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{review.name}</p>
              <p className="text-xs text-muted-foreground">{review.product}</p>
            </div>
          </div>
          <div className="mb-3 flex gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  'h-4 w-4',
                  i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'
                )}
              />
            ))}
          </div>
          <p className="text-sm leading-relaxed text-foreground/80">&ldquo;{review.text}&rdquo;</p>
        </div>
      ))}
    </div>
  )
}
