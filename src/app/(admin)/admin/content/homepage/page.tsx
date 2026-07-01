'use client'

import { useState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'

export default function AdminHomepageContentPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Announcement
  const [announcementText, setAnnouncementText] = useState('')
  const [announcementEnabled, setAnnouncementEnabled] = useState(false)

  // Hero
  const [heroHeadline, setHeroHeadline] = useState('')
  const [heroSubtext, setHeroSubtext] = useState('')
  const [heroCta1, setHeroCta1] = useState('')
  const [heroCta2, setHeroCta2] = useState('')

  // Featured collection
  const [featuredCategorySlug, setFeaturedCategorySlug] = useState('')

  // Section visibility
  const [showTrustBadges, setShowTrustBadges] = useState(true)
  const [showOccasions, setShowOccasions] = useState(true)
  const [showFeaturedCollection, setShowFeaturedCollection] = useState(true)
  const [showHowItWorks, setShowHowItWorks] = useState(true)
  const [showBestSellers, setShowBestSellers] = useState(true)
  const [showPersonalizationBanner, setShowPersonalizationBanner] = useState(true)
  const [showReviewsCarousel, setShowReviewsCarousel] = useState(true)
  const [showInstagramWall, setShowInstagramWall] = useState(true)
  const [showNewsletter, setShowNewsletter] = useState(true)

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/admin/settings')
        const json = await res.json()
        if (json.success) {
          const s = json.data
          setAnnouncementText(s.announcementText ?? '')
          setAnnouncementEnabled(s.announcementEnabled ?? false)
          setHeroHeadline(s.heroHeadline ?? 'Made for Two, Gifted with Love')
          setHeroSubtext(s.heroSubtext ?? 'Matching couple accessories for every milestone.')
          setHeroCta1(s.heroCta1 ?? 'Shop Now')
          setHeroCta2(s.heroCta2 ?? 'Gift Finder')
          setFeaturedCategorySlug(s.featuredCategorySlug ?? '')
          setShowTrustBadges(s.showTrustBadges ?? true)
          setShowOccasions(s.showOccasions ?? true)
          setShowFeaturedCollection(s.showFeaturedCollection ?? true)
          setShowHowItWorks(s.showHowItWorks ?? true)
          setShowBestSellers(s.showBestSellers ?? true)
          setShowPersonalizationBanner(s.showPersonalizationBanner ?? true)
          setShowReviewsCarousel(s.showReviewsCarousel ?? true)
          setShowInstagramWall(s.showInstagramWall ?? true)
          setShowNewsletter(s.showNewsletter ?? true)
        }
      } catch {
        toast.error('Failed to load settings')
      } finally {
        setLoading(false)
      }
    }
    fetchSettings()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          announcementText,
          announcementEnabled,
          heroHeadline,
          heroSubtext,
          heroCta1,
          heroCta2,
          featuredCategorySlug,
          showTrustBadges,
          showOccasions,
          showFeaturedCollection,
          showHowItWorks,
          showBestSellers,
          showPersonalizationBanner,
          showReviewsCarousel,
          showInstagramWall,
          showNewsletter,
        }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Homepage content saved')
      } else {
        toast.error(json.error ?? 'Failed to save')
      }
    } catch {
      toast.error('Failed to save homepage content')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="h-4 w-64 bg-muted rounded animate-pulse" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-32 w-full bg-muted rounded animate-pulse" />
        ))}
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Homepage Content</h1>
          <p className="text-sm text-muted-foreground">Customize your storefront homepage sections</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
          Save All
        </Button>
      </div>

      <div className="space-y-6 max-w-2xl">
        {/* Announcement Bar */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Announcement Bar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Enabled</Label>
              <Switch checked={announcementEnabled} onCheckedChange={setAnnouncementEnabled} />
            </div>
            <div>
              <Label>Text</Label>
              <Input value={announcementText} onChange={(e) => setAnnouncementText(e.target.value)} placeholder="Free shipping above PKR 2,000!" />
            </div>
          </CardContent>
        </Card>

        {/* Hero Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Hero Section</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Headline</Label>
              <Input value={heroHeadline} onChange={(e) => setHeroHeadline(e.target.value)} placeholder="Made for Two, Gifted with Love" />
            </div>
            <div>
              <Label>Subtext</Label>
              <Input value={heroSubtext} onChange={(e) => setHeroSubtext(e.target.value)} placeholder="Matching couple accessories for every milestone." />
            </div>
            <div>
              <Label>Primary CTA</Label>
              <Input value={heroCta1} onChange={(e) => setHeroCta1(e.target.value)} placeholder="Shop Now" />
            </div>
            <div>
              <Label>Secondary CTA</Label>
              <Input value={heroCta2} onChange={(e) => setHeroCta2(e.target.value)} placeholder="Gift Finder" />
            </div>
          </CardContent>
        </Card>

        {/* Featured Collection */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Featured Collection</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Category Slug</Label>
              <Select value={featuredCategorySlug} onValueChange={setFeaturedCategorySlug}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bracelets">Bracelets</SelectItem>
                  <SelectItem value="rings">Rings</SelectItem>
                  <SelectItem value="necklaces">Necklaces</SelectItem>
                  <SelectItem value="watches">Watches</SelectItem>
                  <SelectItem value="keychains">Keychains</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Section Visibility */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Section Visibility</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: 'Trust Badges', key: 'showTrustBadges', value: showTrustBadges, set: setShowTrustBadges },
              { label: 'Shop by Occasion', key: 'showOccasions', value: showOccasions, set: setShowOccasions },
              { label: 'Featured Collection', key: 'showFeaturedCollection', value: showFeaturedCollection, set: setShowFeaturedCollection },
              { label: 'How It Works', key: 'showHowItWorks', value: showHowItWorks, set: setShowHowItWorks },
              { label: 'Best Sellers', key: 'showBestSellers', value: showBestSellers, set: setShowBestSellers },
              { label: 'Personalization Banner', key: 'showPersonalizationBanner', value: showPersonalizationBanner, set: setShowPersonalizationBanner },
              { label: 'Reviews Carousel', key: 'showReviewsCarousel', value: showReviewsCarousel, set: setShowReviewsCarousel },
              { label: 'Instagram Wall', key: 'showInstagramWall', value: showInstagramWall, set: setShowInstagramWall },
              { label: 'Newsletter Signup', key: 'showNewsletter', value: showNewsletter, set: setShowNewsletter },
            ].map((section) => (
              <div key={section.key} className="flex items-center justify-between">
                <Label>{section.label}</Label>
                <Switch checked={section.value} onCheckedChange={section.set} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
