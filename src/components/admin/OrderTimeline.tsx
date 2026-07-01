import { cn } from '@/lib/utils'
import { Check } from 'lucide-react'

interface OrderTimelineProps {
  order: {
    status: string
    createdAt: Date | string
    updatedAt: Date | string
  }
}

interface Step {
  key: string
  label: string
}

const STEPS: Step[] = [
  { key: 'PENDING_PAYMENT', label: 'Order Placed' },
  { key: 'PAID', label: 'Payment Confirmed' },
  { key: 'PROCESSING', label: 'Processing' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'DELIVERED', label: 'Delivered' },
]

const STATUS_ORDER: Record<string, number> = {
  PENDING_PAYMENT: 0,
  COD_PENDING: 0,
  PAID: 1,
  PROCESSING: 2,
  SHIPPED: 3,
  DELIVERED: 4,
  CANCELLED: -1,
  REFUNDED: -1,
}

export default function OrderTimeline({ order }: OrderTimelineProps) {
  const currentIndex = STATUS_ORDER[order.status] ?? -1

  return (
    <div className="space-y-0">
      {STEPS.map((step, idx) => {
        const reached = idx <= currentIndex
        const isLast = idx === STEPS.length - 1
        const isCancelled = order.status === 'CANCELLED' || order.status === 'REFUNDED'

        return (
          <div key={step.key} className="relative flex gap-3 pb-6 last:pb-0">
            {/* Connector line */}
            {!isLast && (
              <div
                className={cn(
                  'absolute left-[11px] top-6 w-0.5 h-6',
                  reached ? 'bg-brand' : 'bg-muted-foreground/20'
                )}
              />
            )}

            {/* Circle */}
            <div
              className={cn(
                'relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2',
                reached
                  ? 'border-brand bg-brand text-white'
                  : 'border-muted-foreground/30 bg-card text-muted-foreground/50'
              )}
            >
              {reached ? (
                <Check className="h-3 w-3" />
              ) : (
                <div className="h-2 w-2 rounded-full bg-muted-foreground/30" />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 pt-0.5">
              <p
                className={cn(
                  'text-sm font-medium',
                  reached ? 'text-foreground' : 'text-muted-foreground/60'
                )}
              >
                {step.label}
              </p>
              {reached && !isCancelled && (
                <p className="text-xs text-muted-foreground">
                  {idx === 0
                    ? new Date(order.createdAt).toLocaleString()
                    : new Date(order.updatedAt).toLocaleString()}
                </p>
              )}
              {isCancelled && step.key === 'PENDING_PAYMENT' && (
                <p className="text-xs text-destructive">
                  {order.status === 'CANCELLED' ? 'Cancelled' : 'Refunded'}
                </p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
