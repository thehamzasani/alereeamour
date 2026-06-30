import { Truck, Gift } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FREE_SHIPPING_THRESHOLD } from '@/constants'
import type { ShippingZoneValue } from '@/constants'

const ZONE_LABELS: Record<ShippingZoneValue, string> = {
  LAHORE: 'Lahore',
  OTHER_PUNJAB: 'Other Punjab',
  KARACHI: 'Karachi',
  OTHER_SINDH: 'Other Sindh',
  KPK: 'Khyber Pakhtunkhwa',
  BALOCHISTAN: 'Balochistan',
  AJK: 'Azad Kashmir',
  OTHER: 'Other Regions',
}

interface ShippingRateData {
  id: string
  zone: ShippingZoneValue
  rate: number
  codFee: number
  estimatedDays: string
}

interface ShippingMethodSelectorProps {
  zone: ShippingZoneValue
  rate: ShippingRateData | null
  subtotal: number
}

export default function ShippingMethodSelector({ zone, rate, subtotal }: ShippingMethodSelectorProps) {
  const zoneLabel = ZONE_LABELS[zone] ?? zone
  const shippingCost = rate?.rate ?? 0
  const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-foreground">Shipping Method</h3>

      <div className={cn('rounded-lg border bg-card p-4')}>
        <div className="flex items-start gap-3">
          <Truck className="mt-0.5 h-5 w-5 text-brand shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-foreground">Standard Delivery — {zoneLabel}</p>
                <p className="text-xs text-muted-foreground">
                  Estimated {rate?.estimatedDays ?? '3-7'} business days
                </p>
              </div>
              <div className="text-right">
                {isFreeShipping ? (
                  <span className="text-sm font-semibold text-green-600 dark:text-green-400">Free</span>
                ) : (
                  <span className="font-accent text-base font-semibold text-foreground">
                    PKR {shippingCost.toLocaleString('en-PK')}
                  </span>
                )}
              </div>
            </div>
            {isFreeShipping && (
              <div className="mt-2 flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
                <Gift className="h-3 w-3" />
                Free shipping unlocked! 🎉
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
