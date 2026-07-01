'use client'

import { useState, useEffect } from 'react'
import { Loader2, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

const ZONE_LABELS: Record<string, string> = {
  LAHORE: 'Lahore',
  OTHER_PUNJAB: 'Other Punjab',
  KARACHI: 'Karachi',
  OTHER_SINDH: 'Other Sindh',
  KPK: 'Khyber Pakhtunkhwa',
  BALOCHISTAN: 'Balochistan',
  AJK: 'Azad Kashmir',
  OTHER: 'Other Regions',
}

interface RateRow {
  zone: string
  rate: number
  codFee: number
  estimatedDays: string
}

export default function AdminShippingPage() {
  const [rates, setRates] = useState<RateRow[]>([])
  const [freeShippingAbove, setFreeShippingAbove] = useState('2000')
  const [isLoading, setIsLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/admin/shipping')
        const json = await res.json()
        if (json.success) {
          setRates(json.data.rates)
          setFreeShippingAbove(String(json.data.freeShippingAbove))
        }
      } catch {
        toast.error('Failed to load shipping rates')
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  const handleRateChange = (zone: string, field: keyof RateRow, value: string) => {
    setRates((prev) =>
      prev.map((r) => {
        if (r.zone !== zone) return r
        const parsed = field === 'estimatedDays' ? value : parseFloat(value)
        return { ...r, [field]: isNaN(parsed as number) ? r[field] : parsed }
      })
    )
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/shipping', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rates: rates.map((r) => ({
            zone: r.zone,
            rate: r.rate,
            codFee: r.codFee,
            estimatedDays: r.estimatedDays,
          })),
          freeShippingAbove: parseFloat(freeShippingAbove) || 2000,
        }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Shipping rates updated')
      } else {
        toast.error(json.error ?? 'Failed to save')
      }
    } catch {
      toast.error('Failed to save shipping rates')
    } finally {
      setSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="h-8 w-48 bg-muted rounded animate-pulse mb-6" />
        <div className="h-4 w-64 bg-muted rounded animate-pulse mb-8" />
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-14 w-full bg-muted rounded animate-pulse mb-2" />
        ))}
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Shipping</h1>
        <p className="text-sm text-muted-foreground">Manage shipping rates and free shipping threshold</p>
      </div>

      {/* Free Shipping Threshold */}
      <div className="mb-6 bg-card border rounded-lg p-4">
        <Label className="text-sm font-medium">Free Shipping Above (PKR)</Label>
        <div className="flex items-center gap-2 mt-1">
          <Input
            type="number"
            min={0}
            step="any"
            value={freeShippingAbove}
            onChange={(e) => setFreeShippingAbove(e.target.value)}
            className="w-48"
          />
          <span className="text-xs text-muted-foreground">
            Orders above this amount qualify for free shipping
          </span>
        </div>
      </div>

      {/* Shipping Rates Table */}
      <div className="rounded-lg border overflow-hidden mb-6">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/50">
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Zone</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Rate (PKR)</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">COD Fee (PKR)</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Est. Delivery</th>
              </tr>
            </thead>
            <tbody>
              {rates.map((rate) => (
                <tr key={rate.zone} className="border-t border-border">
                  <td className="px-4 py-3 text-sm font-medium">{ZONE_LABELS[rate.zone] ?? rate.zone}</td>
                  <td className="px-4 py-3">
                    <Input
                      type="number"
                      min={0}
                      step="any"
                      className="w-28 h-8 text-sm"
                      value={rate.rate}
                      onChange={(e) => handleRateChange(rate.zone, 'rate', e.target.value)}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Input
                      type="number"
                      min={0}
                      step="any"
                      className="w-28 h-8 text-sm"
                      value={rate.codFee}
                      onChange={(e) => handleRateChange(rate.zone, 'codFee', e.target.value)}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Input
                      className="w-36 h-8 text-sm"
                      value={rate.estimatedDays}
                      onChange={(e) => handleRateChange(rate.zone, 'estimatedDays', e.target.value)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} size="lg">
          {saving && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
          <Save className="h-4 w-4 mr-1.5" />
          Save All
        </Button>
      </div>
    </div>
  )
}
