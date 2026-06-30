'use client'

import { useState } from 'react'
import { Gift, Send, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { formatPrice } from '@/lib/utils'

const AMOUNTS = [500, 1000, 1500, 2000, 3000, 5000, 10000]

interface FormData {
  senderName: string
  recipientEmail: string
  recipientName: string
  message: string
}

export default function GiftCardsPage() {
  const [amount, setAmount] = useState<number>(1000)
  const [customAmount, setCustomAmount] = useState<string>('')
  const [form, setForm] = useState<FormData>({
    senderName: '',
    recipientEmail: '',
    recipientName: '',
    message: '',
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const finalAmount = customAmount ? parseInt(customAmount) : amount

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/gift-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientEmail: form.recipientEmail,
          recipientName: form.recipientName,
          senderName: form.senderName,
          amount: finalAmount,
          message: form.message || undefined,
        }),
      })

      const data = await res.json()
      if (!data.success) {
        throw new Error(data.error || 'Failed to create gift card')
      }

      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
          <Check className="h-8 w-8 text-green-600 dark:text-green-400" />
        </div>
        <h1 className="mb-2 font-display text-xl font-bold text-foreground">Gift Card Sent! 🎉</h1>
        <p className="text-sm text-muted-foreground">
          A gift card worth {formatPrice(finalAmount)} has been sent to {form.recipientEmail}.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          They will receive the code via email.
        </p>
        <Button asChild className="mt-6">
          <a href="/gift-cards">Send Another</a>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-6 text-center">
        <Gift className="mx-auto mb-2 h-8 w-8 text-brand" />
        <h1 className="font-display text-2xl font-bold text-foreground">Gift Cards</h1>
        <p className="text-xs text-muted-foreground">
          Give the gift of choice — let them pick what they love.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Amount */}
          <div>
            <Label>Choose Amount</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {AMOUNTS.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => { setAmount(a); setCustomAmount('') }}
                  className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                    amount === a && !customAmount
                      ? 'border-brand bg-brand text-white'
                      : 'border-muted-foreground/20 text-foreground hover:border-brand'
                  }`}
                >
                  {formatPrice(a)}
                </button>
              ))}
            </div>
            <div className="mt-2">
              <Label htmlFor="custom-amount">Custom Amount</Label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">PKR</span>
                <Input
                  id="custom-amount"
                  type="number"
                  min={200}
                  max={10000}
                  placeholder="200 – 10,000"
                  value={customAmount}
                  onChange={(e) => { setCustomAmount(e.target.value); if (e.target.value) setAmount(0) }}
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Sender name */}
          <div>
            <Label htmlFor="senderName">Your Name</Label>
            <Input
              id="senderName"
              required
              value={form.senderName}
              onChange={(e) => setForm({ ...form, senderName: e.target.value })}
              placeholder="e.g. Ali"
            />
          </div>

          {/* Recipient email */}
          <div>
            <Label htmlFor="recipientEmail">Recipient&apos;s Email</Label>
            <Input
              id="recipientEmail"
              type="email"
              required
              value={form.recipientEmail}
              onChange={(e) => setForm({ ...form, recipientEmail: e.target.value })}
              placeholder="friend@example.com"
            />
          </div>

          {/* Recipient name */}
          <div>
            <Label htmlFor="recipientName">Recipient&apos;s Name</Label>
            <Input
              id="recipientName"
              required
              value={form.recipientName}
              onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
              placeholder="e.g. Sarah"
            />
          </div>

          {/* Message */}
          <div>
            <Label htmlFor="message">Personal Message (optional)</Label>
            <Textarea
              id="message"
              maxLength={150}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Write a short message..."
              className="resize-none"
            />
            <p className="mt-1 text-right text-[10px] text-muted-foreground">{form.message.length}/150</p>
          </div>

          {error && <p className="text-xs text-destructive">{error}</p>}

          <Button type="submit" disabled={loading || !finalAmount || finalAmount < 200 || finalAmount > 10000} className="w-full">
            {loading ? 'Sending...' : <><Send className="mr-2 h-4 w-4" /> Send Gift Card</>}
          </Button>
        </form>

        {/* Preview */}
        <div className="sticky top-20 self-start">
          <div className="rounded-lg border bg-brand p-5 text-center text-white shadow-lg">
            <Gift className="mx-auto mb-2 h-10 w-10 text-gold" />
            <h3 className="font-display text-lg font-bold">Gift Card</h3>
            <p className="mt-2 text-2xl font-bold text-gold">{formatPrice(finalAmount || 0)}</p>
            <Separator className="my-3 bg-white/20" />
            <p className="text-xs text-white/80">
              Alaree Amour — Couple Accessories
            </p>
            <p className="mt-1 text-[10px] text-white/60">
              Redeemable online at checkout
            </p>
          </div>

          <div className="mt-3 rounded-lg border bg-card p-3 text-center text-xs text-muted-foreground">
            <p>Gift cards are delivered by email</p>
            <p className="mt-1">Valid for 12 months from purchase</p>
          </div>
        </div>
      </div>
    </div>
  )
}
