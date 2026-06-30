'use client'

import { useState } from 'react'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'

interface LowStockVariant {
  id: string
  productName: string
  productSlug: string
  productImage: string | null
  color: string | null
  size: string | null
  material: string | null
  sku: string
  stock: number
}

interface InventoryAlertProps {
  lowStockVariants: LowStockVariant[]
  onRestocked: () => void
}

export default function InventoryAlert({ lowStockVariants, onRestocked }: InventoryAlertProps) {
  const [restockValues, setRestockValues] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState<Record<string, boolean>>({})

  if (lowStockVariants.length === 0) return null

  const handleRestock = async (variantId: string, currentStock: number) => {
    const newStockStr = restockValues[variantId]
    const newStock = parseInt(newStockStr)
    if (isNaN(newStock) || newStock <= currentStock) {
      toast.error('Enter a quantity higher than current stock')
      return
    }

    setLoading((prev) => ({ ...prev, [variantId]: true }))
    try {
      const res = await fetch('/api/admin/inventory', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates: [{ variantId, newStock }] }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Stock updated')
        setRestockValues((prev) => ({ ...prev, [variantId]: '' }))
        onRestocked()
      } else {
        toast.error(json.error ?? 'Failed to update stock')
      }
    } catch {
      toast.error('Failed to update stock')
    } finally {
      setLoading((prev) => ({ ...prev, [variantId]: false }))
    }
  }

  const variantLabel = (v: LowStockVariant) =>
    [v.color, v.size, v.material].filter(Boolean).join(' / ') || 'Default'

  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 p-4">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
        <h3 className="font-semibold text-amber-800 dark:text-amber-300">
          {lowStockVariants.length} Low Stock {lowStockVariants.length === 1 ? 'Variant' : 'Variants'}
        </h3>
      </div>
      <div className="space-y-2">
        {lowStockVariants.map((variant) => (
          <div
            key={variant.id}
            className="flex items-center gap-3 bg-white dark:bg-amber-950/50 rounded px-3 py-2 text-sm"
          >
            <div className="flex-1 min-w-0">
              <p className="font-medium text-amber-900 dark:text-amber-200 truncate">
                {variant.productName}
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-400">
                {variantLabel(variant)} · {variant.sku}
              </p>
            </div>
            <span className="text-amber-700 dark:text-amber-400 font-medium whitespace-nowrap">
              Stock: {variant.stock}
            </span>
            <Input
              type="number"
              min={variant.stock + 1}
              placeholder="New qty"
              className="w-24 h-8 text-xs"
              value={restockValues[variant.id] ?? ''}
              onChange={(e) => setRestockValues((prev) => ({ ...prev, [variant.id]: e.target.value }))}
            />
            <Button
              size="sm"
              className="h-8 text-xs shrink-0"
              onClick={() => handleRestock(variant.id, variant.stock)}
              disabled={loading[variant.id] || !restockValues[variant.id]}
            >
              {loading[variant.id] ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Restock'}
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}
