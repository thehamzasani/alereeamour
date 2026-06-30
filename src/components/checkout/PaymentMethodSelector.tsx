import { CreditCard, Banknote, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface PaymentMethodSelectorProps {
  value: 'PAYFAST' | 'COD'
  onChange: (method: 'PAYFAST' | 'COD') => void
  codFee: number
}

export default function PaymentMethodSelector({ value, onChange, codFee }: PaymentMethodSelectorProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-foreground">Payment Method</h3>

      <div className="grid gap-3">
        {/* PayFast */}
        <button
          type="button"
          onClick={() => onChange('PAYFAST')}
          className={cn(
            'flex items-start gap-3 rounded-lg border p-4 text-left transition-all',
            value === 'PAYFAST'
              ? 'border-brand bg-brand-light/20 dark:bg-brand/10 ring-1 ring-brand'
              : 'border-border bg-card hover:border-brand/50'
          )}
        >
          <CreditCard className={cn('mt-0.5 h-5 w-5 shrink-0', value === 'PAYFAST' ? 'text-brand' : 'text-muted-foreground')} />
          <div className="min-w-0 flex-1">
            <p className={cn('text-sm font-medium', value === 'PAYFAST' ? 'text-foreground' : 'text-foreground')}>
              Pay Online via PayFast
            </p>
            <p className="text-xs text-muted-foreground">Bank Cards · JazzCash · EasyPaisa</p>
            <div className="mt-1.5 flex flex-wrap gap-1">
              <Badge variant="secondary" className="text-[10px]">Visa</Badge>
              <Badge variant="secondary" className="text-[10px]">Mastercard</Badge>
              <Badge variant="secondary" className="text-[10px]">JazzCash</Badge>
              <Badge variant="secondary" className="text-[10px]">EasyPaisa</Badge>
            </div>
            <div className="mt-2 flex items-center gap-1 text-[10px] text-muted-foreground">
              <ShieldCheck className="h-3 w-3" />
              Secure payment processed by PayFast
            </div>
          </div>
          {value === 'PAYFAST' && (
            <div className="h-5 w-5 shrink-0 rounded-full border-2 border-brand bg-brand flex items-center justify-center">
              <div className="h-2 w-2 rounded-full bg-white" />
            </div>
          )}
        </button>

        {/* COD */}
        <button
          type="button"
          onClick={() => onChange('COD')}
          className={cn(
            'flex items-start gap-3 rounded-lg border p-4 text-left transition-all',
            value === 'COD'
              ? 'border-brand bg-brand-light/20 dark:bg-brand/10 ring-1 ring-brand'
              : 'border-border bg-card hover:border-brand/50'
          )}
        >
          <Banknote className={cn('mt-0.5 h-5 w-5 shrink-0', value === 'COD' ? 'text-brand' : 'text-muted-foreground')} />
          <div className="min-w-0 flex-1">
            <p className={cn('text-sm font-medium', value === 'COD' ? 'text-foreground' : 'text-foreground')}>
              Cash on Delivery
            </p>
            <p className="text-xs text-muted-foreground">
              {codFee > 0 ? `PKR ${codFee.toLocaleString('en-PK')} COD fee applies` : 'Free COD'}
            </p>
          </div>
          {value === 'COD' && (
            <div className="h-5 w-5 shrink-0 rounded-full border-2 border-brand bg-brand flex items-center justify-center">
              <div className="h-2 w-2 rounded-full bg-white" />
            </div>
          )}
        </button>
      </div>
    </div>
  )
}
