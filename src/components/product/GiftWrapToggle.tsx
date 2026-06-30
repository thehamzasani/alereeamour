'use client'

import { Gift } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

interface GiftWrapToggleProps {
  checked: boolean
  onToggle: (checked: boolean) => void
}

export default function GiftWrapToggle({ checked, onToggle }: GiftWrapToggleProps) {
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-card p-3">
      <Gift className="h-5 w-5 text-muted-foreground shrink-0" />
      <div className="flex-1">
        <Label htmlFor="gift-wrap" className="text-sm font-medium text-foreground cursor-pointer">
          Add gift wrapping
        </Label>
        <p className="text-xs text-muted-foreground">PKR 50 — premium gift box with ribbon</p>
      </div>
      <Switch
        id="gift-wrap"
        checked={checked}
        onCheckedChange={onToggle}
      />
    </div>
  )
}
