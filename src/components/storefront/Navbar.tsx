'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import {
  Heart, Menu, LogOut, User, Package, Settings, ChevronDown, ShoppingBag,
} from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn, getInitials } from '@/lib/utils'
import SearchBar from '@/components/shared/SearchBar'
import OccasionFilter from '@/components/shared/OccasionFilter'
import CartDrawer from '@/components/storefront/CartDrawer'
import { useWishlist } from '@/hooks/useWishlist'

const navLinks = [
  { href: '/products', label: 'Shop' },
  { href: '/gift-finder', label: 'Gift Finder' },
  { href: '/gift-cards', label: 'Gift Cards' },
]

export default function Navbar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const { items: wishlistItems } = useWishlist()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <header className="sticky top-0 z-50 bg-[#C2185B] shadow-sm">
      <div className="mx-auto flex h-[52px] max-w-7xl items-center justify-between px-4">
        {/* Left: Logo + Wordmark */}
        <Link href="/" className="flex items-center gap-2" style={{ minWidth: 0 }}>
          <svg width="16" height="16" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0" aria-hidden="true">
            <path d="M16 2C8.268 2 2 8.268 2 16s6.268 14 14 14 14-6.268 14-14S23.732 2 16 2z" fill="url(#navbar-rose-gradient)" />
            <path d="M16 10c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C11.16 18.6 10 20.18 10 22h2c0-1.66 1.34-3 3-3s3 1.34 3 3h2c0-1.82-1.16-3.4-2.78-3.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="white" />
            <defs>
              <linearGradient id="navbar-rose-gradient" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                <stop stopColor="#C2185B" />
                <stop offset="1" stopColor="#880E4F" />
              </linearGradient>
            </defs>
          </svg>
          <span className="truncate text-[13px] font-semibold tracking-tight text-white">
            Alaree Amour
          </span>
        </Link>

        {/* Center Nav (md+) */}
        <nav className="hidden items-center gap-0.5 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'rounded px-3 py-1.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/15 hover:text-white',
                isActive(link.href) && 'bg-white/15 text-white'
              )}
            >
              {link.label}
            </Link>
          ))}
          {/* Occasions Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="rounded px-3 py-1.5 text-sm font-medium text-white/85 hover:bg-white/15 hover:text-white">
                Occasions
                <ChevronDown className="ml-0.5 h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="w-72 p-3">
              <OccasionFilter />
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        {/* Right */}
        <div className="flex items-center gap-0.5">
          <SearchBar />

          {/* Wishlist (md+) */}
          <Link
            href="/wishlist"
            className="relative hidden rounded p-1.5 text-white/85 hover:bg-white/15 hover:text-white transition-colors md:block"
          >
            <Heart className="h-4 w-4" />
            {wishlistItems.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-brand-gold px-0.5 text-[9px] font-bold text-white">
                {wishlistItems.length}
              </span>
            )}
          </Link>

          <CartDrawer />

          {/* Account (md+) */}
          <div className="hidden md:block">
            {session?.user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="rounded p-1 text-white/85 hover:bg-white/15 hover:text-white">
                    <Avatar className="h-7 w-7 border-2 border-white/30">
                      <AvatarImage src={session.user.image ?? undefined} />
                      <AvatarFallback className="text-[10px]">
                        {getInitials(session.user.name ?? 'U')}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem asChild>
                    <Link href="/account" className="cursor-pointer">
                      <User className="mr-2 h-4 w-4" /> My Account
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/account/orders" className="cursor-pointer">
                      <Package className="mr-2 h-4 w-4" /> Orders
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/account/settings" className="cursor-pointer">
                      <Settings className="mr-2 h-4 w-4" /> Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => signOut()}
                    className="cursor-pointer text-destructive focus:text-destructive"
                  >
                    <LogOut className="mr-2 h-4 w-4" /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-1">
                <Button asChild variant="ghost" size="sm" className="text-white/85 hover:bg-white/15 hover:text-white">
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild size="sm" className="bg-white text-brand hover:bg-white/90">
                  <Link href="/register">Register</Link>
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/15 md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] p-0">
              <SheetHeader className="border-b px-4 py-4">
                <SheetTitle className="flex items-center gap-2">
                  <svg width="20" height="20" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <path d="M16 2C8.268 2 2 8.268 2 16s6.268 14 14 14 14-6.268 14-14S23.732 2 16 2z" fill="url(#mobile-navbar-gradient)" />
                    <path d="M16 10c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C11.16 18.6 10 20.18 10 22h2c0-1.66 1.34-3 3-3s3 1.34 3 3h2c0-1.82-1.16-3.4-2.78-3.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="white" />
                    <defs>
                      <linearGradient id="mobile-navbar-gradient" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#C2185B" />
                        <stop offset="1" stopColor="#880E4F" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <span className="font-display text-lg font-bold">Alaree Amour</span>
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 p-4">
                <SheetClose asChild>
                  <Link href="/" className="rounded px-3 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors">
                    Home
                  </Link>
                </SheetClose>
                {navLinks.map((link) => (
                  <SheetClose key={link.href} asChild>
                    <Link
                      href={link.href}
                      className={cn(
                        'rounded px-3 py-2 text-sm font-medium transition-colors',
                        isActive(link.href) ? 'bg-brand text-white' : 'text-foreground hover:bg-muted'
                      )}
                    >
                      {link.label}
                    </Link>
                  </SheetClose>
                ))}
                <SheetClose asChild>
                  <Link
                    href="/wishlist"
                    className="flex items-center gap-2 rounded px-3 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
                  >
                    <Heart className="h-4 w-4" />
                    Wishlist
                    {wishlistItems.length > 0 && (
                      <span className="ml-auto rounded-full bg-brand-gold px-2 text-[10px] font-bold text-white">
                        {wishlistItems.length}
                      </span>
                    )}
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link
                    href="/cart"
                    className="flex items-center gap-2 rounded px-3 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Cart
                  </Link>
                </SheetClose>
              </nav>
              {session?.user ? (
                <div className="border-t p-4">
                  <SheetClose asChild>
                    <Link href="/account" className="flex items-center gap-3 rounded-lg p-2 hover:bg-muted transition-colors">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={session.user.image ?? undefined} />
                        <AvatarFallback className="text-xs">{getInitials(session.user.name ?? 'U')}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium text-foreground">{session.user.name}</p>
                        <p className="text-xs text-muted-foreground">{session.user.email}</p>
                      </div>
                    </Link>
                  </SheetClose>
                  <div className="mt-2 flex flex-col gap-1">
                    <SheetClose asChild>
                      <Link href="/account/orders" className="rounded px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors">
                        Orders
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link href="/account/settings" className="rounded px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors">
                        Settings
                      </Link>
                    </SheetClose>
                    <button
                      onClick={() => signOut()}
                      className="flex items-center gap-2 rounded px-3 py-2 text-sm text-destructive hover:bg-muted transition-colors"
                    >
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-t p-4">
                  <SheetClose asChild>
                    <Button asChild className="mb-2 w-full">
                      <Link href="/login">Login</Link>
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button asChild variant="outline" className="w-full">
                      <Link href="/register">Register</Link>
                    </Button>
                  </SheetClose>
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
