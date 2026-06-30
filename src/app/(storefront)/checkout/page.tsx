'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useCart } from '@/hooks/useCart'
import { ArrowLeft, Loader2, ShoppingBag, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import CheckoutStepper from '@/components/checkout/CheckoutStepper'
import AddressForm from '@/components/checkout/AddressForm'
import ShippingMethodSelector from '@/components/checkout/ShippingMethodSelector'
import PaymentMethodSelector from '@/components/checkout/PaymentMethodSelector'
import OrderSummary from '@/components/checkout/OrderSummary'
import CouponInput from '@/components/checkout/CouponInput'
import { CITY_TO_ZONE, COD_FEE_DEFAULT, FREE_SHIPPING_THRESHOLD } from '@/constants'
import { formatPrice } from '@/lib/utils'
import type { ShippingZoneValue } from '@/constants'

type CheckoutStep = 0 | 1 | 2

interface ShippingRate {
  id: string
  zone: ShippingZoneValue
  rate: number
  codFee: number
  estimatedDays: string
}

export default function CheckoutPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const { items, subtotal, isLoading: cartLoading } = useCart()

  const [step, setStep] = useState<CheckoutStep>(0)
  const [loading, setLoading] = useState(false)

  // Address
  const [addressData, setAddressData] = useState<{
    city?: string
    province?: string
  }>({})

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<'PAYFAST' | 'COD'>('PAYFAST')

  // Coupon
  const [couponCode, setCouponCode] = useState('')
  const [couponDiscount, setCouponDiscount] = useState(0)

  // Gift card
  const [giftCardCode, setGiftCardCode] = useState<string | undefined>()
  const [giftCardDiscount, setGiftCardDiscount] = useState(0)
  const [gcInput, setGcInput] = useState('')
  const [gcLoading, setGcLoading] = useState(false)
  const [gcError, setGcError] = useState('')
  const [gcBalance, setGcBalance] = useState<number | null>(null)

  // Shipping
  const [shippingRate, setShippingRate] = useState<ShippingRate | null>(null)
  const shippingZone: ShippingZoneValue = addressData.city
    ? (CITY_TO_ZONE[addressData.city] ?? 'OTHER')
    : 'OTHER'

  useEffect(() => {
    if (addressData.city) {
      fetch(`/api/shipping?zone=${shippingZone}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data) setShippingRate(data.data)
        })
        .catch(() => {})
    }
  }, [addressData.city, shippingZone])

  // Compute totals
  const codFee = paymentMethod === 'COD'
    ? (shippingRate?.codFee ?? COD_FEE_DEFAULT)
    : 0
  const shippingAmount = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : (shippingRate?.rate ?? 0)
  const discountAmount = couponDiscount
  const giftCardDeduction = giftCardDiscount
  const total = Math.max(0, subtotal - discountAmount + shippingAmount + codFee - giftCardDeduction)

  // Handle address submit
  const handleAddressSubmit = (data: { city: string; province: string }) => {
    setAddressData({ city: data.city, province: data.province })
    setStep(1)
  }

  // Handle gift card apply
  const handleGiftCardApply = async () => {
    const code = gcInput.trim().toUpperCase()
    if (!code) return

    setGcLoading(true)
    setGcError('')

    try {
      const res = await fetch(`/api/gift-cards/${code}`)
      const data = await res.json()

      if (!data.success || !data.data?.valid) {
        setGcError(data.error || 'Invalid gift card')
        return
      }

      setGiftCardCode(code)
      setGcBalance(data.data.balance)
      setGiftCardDiscount(Math.min(data.data.balance, Math.max(0, subtotal - discountAmount + shippingAmount + codFee)))
      toast.success(`Gift card applied! Balance: ${formatPrice(data.data.balance)}`)
    } catch {
      setGcError('Failed to validate gift card')
    } finally {
      setGcLoading(false)
    }
  }

  const handleRemoveGiftCard = () => {
    setGiftCardCode(undefined)
    setGcBalance(null)
    setGiftCardDiscount(0)
    setGcInput('')
  }

  // Handle place order
  const handlePlaceOrder = async () => {
    setLoading(true)

    try {
      const body: Record<string, unknown> = {
        paymentMethod,
        couponCode: couponCode || undefined,
        giftCardCode: giftCardCode || undefined,
        ...addressData,
      }

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await res.json()

      if (!data.success) {
        const errMsg = typeof data.error === 'string' ? data.error : 'Checkout failed'
        toast.error(errMsg)
        return
      }

      const { orderId, paymentMethod: method, orderNumber } = data.data

      if (method === 'PAYFAST') {
        // Get PayFast payload and redirect
        const pfRes = await fetch('/api/checkout/payfast', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId }),
        })

        const pfData = await pfRes.json()
        if (!pfData.success) {
          toast.error('Failed to initiate payment')
          return
        }

        const { payfastUrl, payload } = pfData.data

        // Create hidden form and submit to PayFast
        const form = document.createElement('form')
        form.method = 'POST'
        form.action = payfastUrl

        for (const [key, value] of Object.entries(payload)) {
          const input = document.createElement('input')
          input.type = 'hidden'
          input.name = key
          input.value = String(value)
          form.appendChild(input)
        }

        document.body.appendChild(form)
        form.submit()
      } else {
        // COD — redirect to success
        router.push(`/checkout/success?orderId=${orderId}&method=cod&orderNumber=${orderNumber}`)
      }
    } catch {
      toast.error('Checkout failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Protected: must be logged in or provide guest info
  if (status === 'loading' || cartLoading) {
    return (
      <div className="mx-auto flex max-w-4xl items-center justify-center px-4 py-20">
        <Loader2 className="h-6 w-6 animate-spin text-brand" />
      </div>
    )
  }

  if (!session?.user && status === 'unauthenticated') {
    router.push('/login?callbackUrl=/checkout')
    return null
  }

  if (!cartLoading && items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <ShoppingBag className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
        <h1 className="mb-2 font-display text-xl font-bold text-foreground">Your cart is empty</h1>
        <p className="mb-6 text-sm text-muted-foreground">Add some items before checking out.</p>
        <Button asChild>
          <a href="/products">Browse Products</a>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <CheckoutStepper currentStep={step} />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Main form area */}
        <div>
          {step === 0 && (
            <div>
              <h2 className="mb-4 font-display text-lg font-bold text-foreground">Customer Information</h2>
              <AddressForm onSubmit={handleAddressSubmit} />
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <h2 className="font-display text-lg font-bold text-foreground">Shipping Method</h2>
              <ShippingMethodSelector zone={shippingZone} rate={shippingRate} subtotal={subtotal} />

              <div className="flex items-center justify-between">
                <Button variant="ghost" size="sm" onClick={() => setStep(0)}>
                  <ArrowLeft className="mr-1 h-4 w-4" /> Back
                </Button>
                <Button size="sm" onClick={() => setStep(2)}>
                  Continue to Payment
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h2 className="font-display text-lg font-bold text-foreground">Payment</h2>

              <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} codFee={codFee} />

              <Separator />

              <CouponInput
                subtotal={subtotal}
                onApply={(code, discount) => { setCouponCode(code); setCouponDiscount(discount) }}
                onRemove={() => { setCouponCode(''); setCouponDiscount(0) }}
                appliedCode={couponCode}
                appliedDiscount={couponDiscount}
              />

              <Separator />

              {/* Gift card input */}
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-foreground">Gift Card</h3>
                {giftCardCode ? (
                  <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 dark:border-green-900 dark:bg-green-900/20">
                    <Check className="h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-green-800 dark:text-green-300">{giftCardCode}</p>
                      {gcBalance !== null && (
                        <p className="text-[10px] text-green-700 dark:text-green-400">
                          Balance: {formatPrice(gcBalance)} · Applied: {formatPrice(giftCardDiscount)}
                        </p>
                      )}
                    </div>
                    <button onClick={handleRemoveGiftCard} className="shrink-0 text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-200 transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      value={gcInput}
                      onChange={(e) => { setGcInput(e.target.value); setGcError('') }}
                      placeholder="Gift card code"
                      onKeyDown={(e) => e.key === 'Enter' && handleGiftCardApply()}
                    />
                    <Button type="button" variant="outline" size="sm" onClick={handleGiftCardApply} disabled={gcLoading || !gcInput.trim()}>
                      {gcLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
                    </Button>
                  </div>
                )}
                {gcError && <p className="text-xs text-destructive">{gcError}</p>}
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <Button variant="ghost" size="sm" onClick={() => setStep(1)}>
                  <ArrowLeft className="mr-1 h-4 w-4" /> Back
                </Button>
                <Button size="lg" onClick={handlePlaceOrder} disabled={loading || total <= 0} className="min-w-[160px]">
                  {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</> : `Place Order — ${formatPrice(total)}`}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar summary */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <OrderSummary
            items={items.map((item) => ({
              id: item.id,
              quantity: item.quantity,
              price: item.variant.price,
              product: item.product,
              variant: item.variant,
            }))}
            subtotal={subtotal}
            discountAmount={discountAmount}
            shippingAmount={shippingAmount}
            codFee={codFee}
            giftCardDiscount={giftCardDiscount}
            total={total}
          />
        </div>
      </div>
    </div>
  )
}


