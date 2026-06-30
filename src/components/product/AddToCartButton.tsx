'use client'

import { useState } from 'react'
import { ShoppingBag, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/hooks/useCart'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface AddToCartButtonProps {
  variantId: string
  productId: string
  personalizationText?: string
  giftWrap?: boolean
  giftMessage?: string
  disabled?: boolean
  outOfStock?: boolean
  className?: string
  compact?: boolean
}

export default function AddToCartButton({
  variantId,
  productId,
  personalizationText,
  giftWrap,
  giftMessage,
  disabled,
  outOfStock,
  className,
  compact,
}: AddToCartButtonProps) {
  const { addItem } = useCart()
  const [adding, setAdding] = useState(false)
  const [showCheck, setShowCheck] = useState(false)

  const handleClick = () => {
    if (adding || disabled || outOfStock) return
    setAdding(true)
    addItem(
      { productId, variantId, personalizationText, giftWrap, giftMessage },
      {
        onSuccess: () => {
          setShowCheck(true)
          toast.success('Added to cart! 🛍')
          setTimeout(() => {
            setShowCheck(false)
            setAdding(false)
          }, 1500)
        },
        onError: () => {
          toast.error('Failed to add to cart')
          setAdding(false)
        },
      }
    )
  }

  if (outOfStock) {
    return <Button disabled className={cn('w-full', className)}>Out of Stock</Button>
  }

  if (compact) {
    return (
      <Button
        size="sm"
        onClick={handleClick}
        disabled={adding || disabled}
        className={cn('min-w-[100px] transition-all', showCheck && 'bg-green-600 hover:bg-green-600', className)}
      >
        {showCheck ? (
          <><Check className="mr-1 h-3.5 w-3.5" /> Added</>
        ) : (
          <><ShoppingBag className="mr-1 h-3.5 w-3.5" /> Add</>
        )}
      </Button>
    )
  }

  return (
    <Button
      size="lg"
      onClick={handleClick}
      disabled={adding || disabled}
      className={cn(
        'w-full transition-all',
        showCheck && 'bg-green-600 hover:bg-green-600',
        className
      )}
    >
      {showCheck ? (
        <><Check className="mr-2 h-4 w-4" /> Added to Cart!</>
      ) : (
        <><ShoppingBag className="mr-2 h-4 w-4" /> Add to Cart</>
      )}
    </Button>
  )
}
