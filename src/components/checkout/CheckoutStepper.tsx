import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const STEPS = ['Customer Info', 'Shipping', 'Payment'] as const

interface CheckoutStepperProps {
  currentStep: number
}

export default function CheckoutStepper({ currentStep }: CheckoutStepperProps) {
  return (
    <div className="mb-8 flex items-center justify-center gap-0">
      {STEPS.map((label, i) => {
        const isCompleted = i < currentStep
        const isActive = i === currentStep

        return (
          <div key={label} className="flex items-center">
            {/* Circle + Label */}
            <div className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium transition-colors',
                  isCompleted && 'bg-brand text-white',
                  isActive && 'bg-brand text-white ring-4 ring-brand-light dark:ring-brand/30',
                  !isCompleted && !isActive && 'bg-muted text-muted-foreground'
                )}
              >
                {isCompleted ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <span
                className={cn(
                  'text-xs whitespace-nowrap',
                  (isActive || isCompleted) ? 'text-foreground font-medium' : 'text-muted-foreground'
                )}
              >
                {label}
              </span>
            </div>

            {/* Connecting bar */}
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  'mx-2 h-0.5 w-12 md:w-20 transition-colors',
                  i < currentStep ? 'bg-brand' : 'bg-muted'
                )}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
