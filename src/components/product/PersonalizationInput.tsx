'use client'

import { MAX_PERSONALIZATION_LENGTH } from '@/constants'
import { cn } from '@/lib/utils'

interface PersonalizationInputProps {
  label?: string
  placeholder?: string
  maxLength?: number
  value: string
  onChange: (value: string) => void
}

export default function PersonalizationInput({
  label,
  placeholder = 'Enter personalization text...',
  maxLength = MAX_PERSONALIZATION_LENGTH,
  value,
  onChange,
}: PersonalizationInputProps) {
  const charsLeft = maxLength - value.length
  const isNearLimit = charsLeft <= 10

  return (
    <div className="space-y-1.5">
      {label && <p className="text-sm font-medium text-foreground">{label}</p>}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, maxLength))}
        placeholder={placeholder}
        maxLength={maxLength}
        rows={2}
        className={cn(
          'w-full rounded-md border bg-background px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring',
          isNearLimit ? 'border-red-400 focus-visible:ring-red-400' : 'border-input'
        )}
      />
      <p
        className={cn(
          'text-right text-xs',
          isNearLimit ? 'text-red-500 font-medium' : 'text-muted-foreground'
        )}
      >
        {charsLeft} characters left
      </p>
    </div>
  )
}
