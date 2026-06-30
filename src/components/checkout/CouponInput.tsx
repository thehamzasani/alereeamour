'use client'

import { useState } from 'react'
import { Tag, X, Check, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { formatPrice } from '@/lib/utils'

interface CouponInputProps {
  subtotal: number
  onApply: (code: string, discountAmount: number) => void
  onRemove: () => void
  appliedCode?: string
  appliedDiscount?: number
}

export default function CouponInput({ subtotal, onApply, onRemove, appliedCode, appliedDiscount }: CouponInputProps) {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleApply = async () => {
    const trimmed = code.trim().toUpperCase()
    if (!trimmed) return

    setLoading(true)
    setError('')

    try {
      const res = await fetch(`/api/coupons/${trimmed}?subtotal=${subtotal}`)
      const data = await res.json()

      if (!data.success) {
        setError(data.error || 'Invalid coupon')
        return
      }

      if (!data.data?.valid) {
        setError(data.data?.message || 'Coupon is not applicable')
        return
      }

      const discountAmount = data.data.discountAmount || 0
      onApply(trimmed, discountAmount)
      toast.success(`Coupon applied! You saved ${formatPrice(discountAmount)}`)
      setCode('')
    } catch {
      setError('Failed to validate coupon')
    } finally {
      setLoading(false)
    }
  }

  if (appliedCode) {
    return (
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-foreground">Coupon</h3>
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 dark:border-green-900 dark:bg-green-900/20">
          <Check className="h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-green-800 dark:text-green-300">
              {appliedCode}
            </p>
            {appliedDiscount !== undefined && appliedDiscount > 0 && (
              <p className="text-[10px] text-green-700 dark:text-green-400">
                You saved {formatPrice(appliedDiscount)}
              </p>
            )}
          </div>
          <button
            onClick={onRemove}
            className="shrink-0 text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-200 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-foreground">Coupon Code</h3>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={code}
            onChange={(e) => { setCode(e.target.value); setError('') }}
            placeholder="Enter coupon code"
            className="pl-9"
            onKeyDown={(e) => e.key === 'Enter' && handleApply()}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleApply}
          disabled={loading || !code.trim()}
          size="sm"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
        </Button>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
