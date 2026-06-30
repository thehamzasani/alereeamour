'use client'

import { useState, useCallback } from 'react'
import { Heart } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useWishlist } from '@/hooks/useWishlist'
import { toast } from 'sonner'

interface WishlistButtonProps {
  productId: string
  className?: string
  size?: 'sm' | 'md'
}

export default function WishlistButton({ productId, className, size = 'sm' }: WishlistButtonProps) {
  const { isInWishlist, toggle } = useWishlist()
  const [animating, setAnimating] = useState(false)
  const inWishlist = isInWishlist(productId)

  const handleToggle = useCallback(() => {
    setAnimating(true)
    toggle(productId)
    if (inWishlist) {
      toast.success('Removed from wishlist')
    } else {
      toast.success('Added to wishlist ❤️')
    }
    setTimeout(() => setAnimating(false), 400)
  }, [productId, inWishlist, toggle])

  const sizeClass = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'

  return (
    <button
      onClick={handleToggle}
      className={cn(
        'flex items-center justify-center rounded-full p-1.5 transition-all duration-200',
        inWishlist ? 'text-brand' : 'text-muted-foreground hover:text-brand',
        animating && 'scale-125',
        className
      )}
      aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      <Heart
        className={cn(
          sizeClass,
          'transition-all duration-200',
          inWishlist && 'fill-brand',
          animating && 'scale-110'
        )}
      />
    </button>
  )
}
