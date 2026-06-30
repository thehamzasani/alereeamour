import { db } from '@/lib/db'
import AnnouncementBar from '@/components/storefront/AnnouncementBar'
import Navbar from '@/components/storefront/Navbar'
import MobileNav from '@/components/storefront/MobileNav'
import Footer from '@/components/storefront/Footer'

export default async function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const settings = await db.storeSettings.findFirst()

  // Maintenance mode: show full-screen maintenance page
  if (settings?.maintenanceMode) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
        <svg width="48" height="48" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="mb-6">
          <path d="M16 2C8.268 2 2 8.268 2 16s6.268 14 14 14 14-6.268 14-14S23.732 2 16 2z" fill="url(#maintenance-gradient)" />
          <path d="M16 10c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C11.16 18.6 10 20.18 10 22h2c0-1.66 1.34-3 3-3s3 1.34 3 3h2c0-1.82-1.16-3.4-2.78-3.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="white" />
          <defs>
            <linearGradient id="maintenance-gradient" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
              <stop stopColor="#C2185B" />
              <stop offset="1" stopColor="#880E4F" />
            </linearGradient>
          </defs>
        </svg>
        <h1 className="mb-2 font-display text-2xl font-bold text-foreground">{settings.storeName}</h1>
        <p className="text-muted-foreground">{settings.maintenanceMessage}</p>
        <div className="mt-6 flex gap-3">
          {settings.instagramUrl && (
            <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-brand hover:underline">
              Instagram
            </a>
          )}
          {settings.facebookUrl && (
            <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-brand hover:underline">
              Facebook
            </a>
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      <AnnouncementBar />
      <Navbar />
      <main className="min-h-screen pt-[52px] pb-16 md:pb-0">{children}</main>
      <MobileNav />
      <Footer />
    </>
  )
}
