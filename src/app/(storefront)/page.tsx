import Link from 'next/link'
import { db } from '@/lib/db'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import ProductCard from '@/components/product/ProductCard'
import OccasionFilter from '@/components/shared/OccasionFilter'
import ReviewsCarousel from '@/components/homepage/ReviewsCarousel'
import NewsletterForm from '@/components/homepage/NewsletterForm'
import { Truck, RotateCcw, ShieldCheck, Wallet, Heart, Sparkles, Gift, Star, Camera, ChevronRight } from 'lucide-react'
import type { ProductWithDetails } from '@/types'

const productInclude = {
  category: { select: { id: true, name: true, slug: true } },
  variants: {
    select: {
      id: true,
      color: true,
      size: true,
      material: true,
      sku: true,
      price: true,
      salePrice: true,
      saleStart: true,
      saleEnd: true,
      stock: true,
    },
  },
  images: { orderBy: { order: 'asc' as const }, select: { id: true, url: true, publicId: true, order: true } },
}

const FEATURED_REVIEWS = [
  {
    name: 'Ayesha K.',
    product: 'His & Hers Bracelet Set',
    rating: 5,
    text: 'Absolutely love these! We wear them every day and get so many compliments. The engraving made it extra special.',
  },
  {
    name: 'Usman R.',
    product: 'Couple Ring Set',
    rating: 5,
    text: 'Perfect quality rings. The sizing guide was spot on. My fiancée cried when I gave them to her!',
  },
  {
    name: 'Zara M.',
    product: 'Personalized Keychain Duo',
    rating: 4,
    text: 'Lovely little detail with our initials. Shipping was fast and the packaging was beautiful.',
  },
]

const INSTAGRAM_PLACEHOLDERS = [
  { id: 1, label: 'Couple Style' },
  { id: 2, label: 'Gift Unboxing' },
  { id: 3, label: 'Matching Looks' },
  { id: 4, label: 'Date Night' },
  { id: 5, label: 'Our Favorites' },
  { id: 6, label: 'New Arrivals' },
]

export default async function HomePage() {
  const [featuredProducts, newArrivals, settings] = await Promise.all([
    db.product.findMany({
      where: { status: 'ACTIVE' },
      orderBy: { salesCount: 'desc' },
      take: 6,
      include: productInclude,
    }),
    db.product.findMany({
      where: { status: 'ACTIVE' },
      orderBy: { createdAt: 'desc' },
      take: 4,
      include: productInclude,
    }),
    db.storeSettings.findFirst(),
  ])

  const typedFeatured = featuredProducts as unknown as ProductWithDetails[]
  const typedNewArrivals = newArrivals as unknown as ProductWithDetails[]

  return (
    <>
      {/* Section 1 — Hero */}
      <section className="relative flex min-h-[70vh] items-center overflow-hidden bg-gradient-to-br from-brand to-brand-dark">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-brand-gold/30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        </div>
        <div className="container relative z-10 mx-auto px-4 md:px-8">
          <div className="flex flex-col items-center gap-8 md:flex-row">
            <div className="flex-1 text-center md:text-left">
              <h1 className="font-display text-5xl leading-tight text-white md:text-7xl">
                Made for Two,<br />
                <span className="text-brand-gold">Gifted with Love</span>
              </h1>
              <p className="mt-4 max-w-lg text-lg text-white/80 md:text-xl">
                Matching couple accessories for every milestone.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4 justify-center md:justify-start">
                <Button asChild size="lg" className="bg-white text-brand hover:bg-white/90">
                  <Link href="/products">Shop Now</Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="border-white text-white hover:bg-white/10">
                  <Link href="/gift-finder">Gift Finder</Link>
                </Button>
              </div>
            </div>
            <div className="hidden flex-1 md:block">
              <div className="relative mx-auto h-80 w-80 lg:h-96 lg:w-96">
                <div className="absolute inset-0 rounded-full bg-brand-gold/20 blur-2xl" />
                <div className="relative flex h-full w-full items-center justify-center">
                  <div className="grid grid-cols-2 gap-3">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="flex h-36 w-36 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm lg:h-44 lg:w-44"
                      >
                        <Heart className="h-10 w-10 text-white/60" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2 — Trust Badges */}
      <section className="border-y border-brand-border bg-brand-cream/40 dark:bg-brand/10">
        <div className="container mx-auto grid grid-cols-2 gap-4 px-4 py-6 md:grid-cols-4 md:px-8 md:py-8">
          {[
            { icon: Truck, label: 'Free Shipping', sub: 'Above PKR 2,000' },
            { icon: RotateCcw, label: 'Easy Returns', sub: 'Within 7 days' },
            { icon: ShieldCheck, label: 'Secure Payment', sub: '100% protected' },
            { icon: Wallet, label: 'COD Available', sub: 'Pay on delivery' },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div key={item.label} className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/10 dark:bg-brand/20">
                  <Icon className="h-5 w-5 text-brand" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.sub}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Section 3 — Shop by Occasion */}
      <section className="container mx-auto px-4 py-12 md:px-8 md:py-16">
        <h2 className="mb-6 text-center font-display text-2xl font-bold text-foreground md:text-3xl">
          Shop by Occasion
        </h2>
        <OccasionFilter className="justify-center" />
      </section>

      {/* Section 4 — Featured Collection */}
      <section className="bg-brand-cream/20 dark:bg-brand/5">
        <div className="container mx-auto px-4 py-12 md:px-8 md:py-16">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-foreground md:text-3xl">Our Collection</h2>
            <Button asChild variant="link" className="text-brand">
              <Link href="/products">
                View All <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-6">
            {typedNewArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Section 5 — How It Works */}
      <section className="container mx-auto px-4 py-12 md:px-8 md:py-16">
        <h2 className="mb-10 text-center font-display text-2xl font-bold text-foreground md:text-3xl">
          How It Works
        </h2>
        <div className="grid gap-8 md:grid-cols-3">
          {[
            { icon: Sparkles, step: '01', title: 'Browse & Choose', desc: 'Explore our curated collection of matching couple sets.' },
            { icon: Heart, step: '02', title: 'Personalize It', desc: 'Add names, dates, or initials to make it truly yours.' },
            { icon: Gift, step: '03', title: 'We Deliver', desc: 'Gift-wrapped with care and delivered to your doorstep.' },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div key={item.step} className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-light dark:bg-brand/20">
                  <Icon className="h-7 w-7 text-brand" />
                </div>
                <span className="mb-1 text-xs font-semibold uppercase tracking-widest text-brand">{item.step}</span>
                <h3 className="mb-2 font-display text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="max-w-xs text-sm text-muted-foreground">{item.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Section 6 — Best Sellers */}
      <section className="bg-brand-cream/20 dark:bg-brand/5">
        <div className="container mx-auto px-4 py-12 md:px-8 md:py-16">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-foreground md:text-3xl">Best Sellers</h2>
            <Button asChild variant="link" className="text-brand">
              <Link href="/collections/best-sellers">
                Shop Best Sellers <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6 lg:gap-6">
            {typedFeatured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Section 7 — Personalization Banner */}
      <section className="bg-brand-cream dark:bg-brand/10">
        <div className="container mx-auto flex flex-col items-center px-4 py-12 text-center md:px-8 md:py-16">
          <Heart className="mb-4 h-8 w-8 text-brand" />
          <h2 className="font-display text-2xl font-bold text-foreground md:text-3xl">Make It Yours</h2>
          <p className="mt-2 max-w-md text-muted-foreground">
            Add names, dates, or initials to create something truly one-of-a-kind.
          </p>
          <Button asChild className="mt-6 bg-brand text-white hover:bg-brand/90">
            <Link href="/products?personalization=true">Shop Personalizable Gifts</Link>
          </Button>
        </div>
      </section>

      {/* Section 8 — Customer Reviews */}
      <section className="container mx-auto px-4 py-12 md:px-8 md:py-16">
        <h2 className="mb-8 text-center font-display text-2xl font-bold text-foreground md:text-3xl">
          What Our Customers Say
        </h2>
        <ReviewsCarousel />
        {/* Static fallback for JS-disabled */}
        <noscript>
          <div className="grid gap-6 md:grid-cols-3">
            {FEATURED_REVIEWS.map((review, idx) => (
              <div key={idx} className="rounded-xl border bg-card p-6 shadow-sm">
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                    {review.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{review.name}</p>
                    <p className="text-xs text-muted-foreground">{review.product}</p>
                  </div>
                </div>
                <div className="mb-3 flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={cn('h-4 w-4', i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')}
                    />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-foreground/80">&ldquo;{review.text}&rdquo;</p>
              </div>
            ))}
          </div>
        </noscript>
      </section>

      {/* Section 9 — Instagram Wall */}
      <section className="bg-brand-cream/20 dark:bg-brand/5">
        <div className="container mx-auto px-4 py-12 md:px-8 md:py-16">
          <div className="mb-8 text-center">
            <Camera className="mx-auto mb-2 h-6 w-6 text-brand" />
            <h2 className="font-display text-2xl font-bold text-foreground md:text-3xl">As Seen on Instagram</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Tag us{' '}
              <a
                href={settings?.instagramUrl ?? '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-brand hover:underline"
              >
                @alareeamour
              </a>{' '}
              for a chance to be featured!
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
            {INSTAGRAM_PLACEHOLDERS.map((item) => (
              <a
                key={item.id}
                href={settings?.instagramUrl ?? '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square overflow-hidden rounded-xl bg-muted"
              >
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand/20 to-brand-dark/20">
                  <Camera className="h-8 w-8 text-muted-foreground/40 group-hover:hidden" />
                </div>
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                  <div className="flex flex-col items-center gap-1 text-white">
                    <Camera className="h-6 w-6" />
                    <span className="text-xs font-medium">{item.label}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Section 10 — Newsletter */}
      <section className="bg-brand py-12 md:py-16">
        <div className="container mx-auto px-4 text-center md:px-8">
          <h2 className="font-display text-2xl font-bold text-white md:text-3xl">Get 10% Off Your First Order</h2>
          <p className="mt-2 text-white/80">
            Subscribe to our newsletter and receive exclusive offers, style tips, and early access.
          </p>
          <div className="mt-6">
            <NewsletterForm />
          </div>
          <p className="mt-3 text-xs text-white/50">No spam, ever. Unsubscribe anytime.</p>
        </div>
      </section>
    </>
  )
}
