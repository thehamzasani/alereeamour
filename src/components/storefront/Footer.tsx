'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Instagram, Facebook, MessageCircle, Music2, Mail, ArrowRight } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'

const shopLinks = [
  { href: '/products', label: 'All Products' },
  { href: '/products?category=bracelets', label: 'Bracelets' },
  { href: '/products?category=rings', label: 'Rings' },
  { href: '/products?category=necklaces', label: 'Necklaces' },
  { href: '/products?category=watches', label: 'Watches' },
  { href: '/products?category=keychains', label: 'Keychains' },
  { href: '/gift-finder', label: 'Gift Finder' },
  { href: '/gift-cards', label: 'Gift Cards' },
]

const helpLinks = [
  { href: '/contact', label: 'Contact Us' },
  { href: '/shipping', label: 'Shipping & Delivery' },
  { href: '/returns', label: 'Returns & Exchanges' },
  { href: '/faq', label: 'FAQ' },
  { href: '/size-guide', label: 'Size Guide' },
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms of Service' },
]

export default function Footer() {
  const [email, setEmail] = useState('')
  const [subscribing, setSubscribing] = useState(false)

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubscribing(true)
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })
      if (res.ok) {
        toast.success('Subscribed! Check your inbox for updates.')
        setEmail('')
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to subscribe')
      }
    } catch {
      toast.error('Something went wrong')
    } finally {
      setSubscribing(false)
    }
  }

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href="/" className="mb-3 flex items-center gap-2">
              <svg width="20" height="20" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M16 2C8.268 2 2 8.268 2 16s6.268 14 14 14 14-6.268 14-14S23.732 2 16 2z" fill="url(#footer-gradient)" />
                <path d="M16 10c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C11.16 18.6 10 20.18 10 22h2c0-1.66 1.34-3 3-3s3 1.34 3 3h2c0-1.82-1.16-3.4-2.78-3.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="white" />
                <defs>
                  <linearGradient id="footer-gradient" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#C2185B" />
                    <stop offset="1" stopColor="#880E4F" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="font-display text-lg font-bold text-foreground">Alaree Amour</span>
            </Link>
            <p className="mb-4 text-sm text-muted-foreground">
              Matching couple accessories for every love story. Handcrafted with care in Pakistan.
            </p>
            <div className="flex items-center gap-2">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="rounded-full bg-muted p-2 text-muted-foreground hover:bg-brand hover:text-white transition-colors">
                <Instagram className="h-4 w-4" />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="rounded-full bg-muted p-2 text-muted-foreground hover:bg-brand hover:text-white transition-colors">
                <Facebook className="h-4 w-4" />
              </a>
              <a href="https://wa.me/92" target="_blank" rel="noopener noreferrer" className="rounded-full bg-muted p-2 text-muted-foreground hover:bg-brand hover:text-white transition-colors">
                <MessageCircle className="h-4 w-4" />
              </a>
              <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" className="rounded-full bg-muted p-2 text-muted-foreground hover:bg-brand hover:text-white transition-colors">
                <Music2 className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="mb-3 text-sm font-semibold text-foreground">Shop</h4>
            <ul className="space-y-2">
              {shopLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-brand transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="mb-3 text-sm font-semibold text-foreground">Help</h4>
            <ul className="space-y-2">
              {helpLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-brand transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="mb-3 text-sm font-semibold text-foreground">Newsletter</h4>
            <p className="mb-3 text-sm text-muted-foreground">
              Subscribe for exclusive offers, new arrivals, and love stories.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                className="h-9"
              />
              <Button type="submit" size="sm" disabled={subscribing}>
                <Mail className="h-4 w-4" />
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col items-center justify-between gap-4 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Alaree Amour. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Secure payments by PayFast</span>
            <span className="flex gap-1">
              <span className="rounded border bg-background px-2 py-0.5 text-[10px]">Visa</span>
              <span className="rounded border bg-background px-2 py-0.5 text-[10px]">MC</span>
              <span className="rounded border bg-background px-2 py-0.5 text-[10px]">JazzCash</span>
              <span className="rounded border bg-background px-2 py-0.5 text-[10px]">EasyPaisa</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
