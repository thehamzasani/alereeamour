'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Wand2, ArrowLeft, ArrowRight, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { OCCASIONS } from '@/constants'

const BUDGETS = [
  { value: 'under-500', label: 'Under PKR 500' },
  { value: '500-1000', label: 'PKR 500 – 1,000' },
  { value: '1000-2000', label: 'PKR 1,000 – 2,000' },
  { value: '2000-5000', label: 'PKR 2,000 – 5,000' },
  { value: '5000+', label: 'PKR 5,000+' },
]

const STYLES = [
  { value: 'modern', label: 'Modern & Minimal' },
  { value: 'classic', label: 'Classic & Timeless' },
  { value: 'bohemian', label: 'Bohemian' },
  { value: 'luxury', label: 'Luxury & Premium' },
  { value: 'customizable', label: 'Personalized' },
]

type Step = 'occasion' | 'budget' | 'style'

export default function GiftFinderPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('occasion')
  const [occasion, setOccasion] = useState<string>('')
  const [budget, setBudget] = useState<string>('')
  const [style, setStyle] = useState<string>('')

  const handleFind = () => {
    const params = new URLSearchParams()
    if (occasion) params.set('occasion', occasion)
    if (budget) params.set('budget', budget)
    if (style) params.set('style', style)
    router.push(`/products?${params.toString()}`)
  }

  const handleBack = () => {
    if (step === 'budget') setStep('occasion')
    else if (step === 'style') setStep('budget')
  }

  const steps: Step[] = ['occasion', 'budget', 'style']
  const stepIndex = steps.indexOf(step)

  const getContext = () => {
    const parts: string[] = []
    if (occasion) parts.push(occasion.replace('-', ' '))
    if (budget) parts.push(budget.replace('-', ' – ').replace('+', '+'))
    if (style) parts.push(style)
    return parts.length ? parts.join(', ') : 'just browsing'
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      {/* Progress */}
      <div className="mb-8 flex items-center justify-center gap-2">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition-colors ${
                i <= stepIndex ? 'bg-brand text-white' : 'bg-muted text-muted-foreground'
              }`}
            >
              {i + 1}
            </div>
            {i < steps.length - 1 && (
              <div className={`h-0.5 w-8 transition-colors ${i < stepIndex ? 'bg-brand' : 'bg-muted'}`} />
            )}
          </div>
        ))}
      </div>

      <div className="rounded-lg border bg-card p-6">
        <div className="mb-6 text-center">
          <Wand2 className="mx-auto mb-2 h-8 w-8 text-brand" />
          <h1 className="font-display text-xl font-bold text-foreground">Gift Finder</h1>
          <p className="text-xs text-muted-foreground">
            {step === 'occasion' && "Who's it for?"}
            {step === 'budget' && 'What is your budget?'}
            {step === 'style' && 'What style do they prefer?'}
          </p>
        </div>

        {/* Occasion Step */}
        {step === 'occasion' && (
          <div className="flex flex-wrap justify-center gap-2">
            {OCCASIONS.map(({ value, label }) => (
              <Badge
                key={value}
                variant={occasion === value ? 'default' : 'outline'}
                className={`cursor-pointer px-4 py-2 text-sm capitalize ${
                  occasion === value ? 'bg-brand hover:bg-brand-dark' : 'hover:bg-muted'
                }`}
                onClick={() => setOccasion(value)}
              >
                {label}
              </Badge>
            ))}
          </div>
        )}

        {/* Budget Step */}
        {step === 'budget' && (
          <div className="flex flex-wrap justify-center gap-2">
            {BUDGETS.map(({ value, label }) => (
              <Badge
                key={value}
                variant={budget === value ? 'default' : 'outline'}
                className={`cursor-pointer px-4 py-2 text-sm ${
                  budget === value ? 'bg-brand hover:bg-brand-dark' : 'hover:bg-muted'
                }`}
                onClick={() => setBudget(value)}
              >
                {label}
              </Badge>
            ))}
          </div>
        )}

        {/* Style Step */}
        {step === 'style' && (
          <div className="flex flex-wrap justify-center gap-2">
            {STYLES.map(({ value, label }) => (
              <Badge
                key={value}
                variant={style === value ? 'default' : 'outline'}
                className={`cursor-pointer px-4 py-2 text-sm ${
                  style === value ? 'bg-brand hover:bg-brand-dark' : 'hover:bg-muted'
                }`}
                onClick={() => setStyle(value)}
              >
                {label}
              </Badge>
            ))}
          </div>
        )}

        {/* Navigation */}
        <div className="mt-8 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            disabled={step === 'occasion'}
          >
            <ArrowLeft className="mr-1 h-4 w-4" /> Back
          </Button>

          {step !== 'style' ? (
            <Button
              size="sm"
              onClick={() => setStep(stepIndex < 2 ? steps[stepIndex + 1] : 'style')}
              disabled={!occasion || (step === 'budget' && !budget)}
            >
              Next <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          ) : (
            <Button size="sm" onClick={handleFind} disabled={!occasion && !budget && !style}>
              <Sparkles className="mr-1 h-4 w-4" /> Find Gifts
            </Button>
          )}
        </div>
      </div>

      {/* Context summary */}
      <p className="mt-4 text-center text-xs text-muted-foreground">
        Browsing for: <span className="font-medium text-foreground capitalize">{getContext()}</span>
      </p>

      <div className="mt-6 text-center">
        <Link href="/products" className="text-xs text-brand hover:underline">
          or browse all products
        </Link>
      </div>
    </div>
  )
}
