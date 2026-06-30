'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'

const DISMISS_KEY = 'alaree_announcement_dismissed'

interface StoreSettings {
  announcementText: string | null
  announcementEnabled: boolean
}

export default function AnnouncementBar() {
  const [settings, setSettings] = useState<StoreSettings | null>(null)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    fetch('/api/storefront/settings')
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data) {
          setSettings(json.data)
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const stored = sessionStorage.getItem(DISMISS_KEY)
    if (stored === 'true') setDismissed(true)
  }, [])

  if (!settings?.announcementEnabled || !settings.announcementText || dismissed) return null

  const handleDismiss = () => {
    setDismissed(true)
    sessionStorage.setItem(DISMISS_KEY, 'true')
  }

  return (
    <div className="relative bg-brand text-center text-sm text-white">
      <div className="mx-auto max-w-7xl px-4 py-2 pr-10">
        <p>{settings.announcementText}</p>
      </div>
      <button
        onClick={handleDismiss}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-white/80 hover:text-white transition-colors"
        aria-label="Dismiss announcement"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
