'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  LayoutDashboard, ShoppingBag, Package, Boxes, Users, Star, Tag, Bell,
  Truck, RotateCcw, FileText, BarChart3, ScrollText, Settings, Menu, LogOut,
  Diamond,
} from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { cn, getInitials } from '@/lib/utils'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
  badge?: number
  adminOnly?: boolean
}

interface NavGroup {
  label: string
  items: NavItem[]
}

interface AdminSidebarProps {
  adminName: string
  adminEmail: string
  adminImage: string | null
  adminRole: string
}

function SidebarContent({ adminName, adminEmail, adminImage, adminRole }: AdminSidebarProps) {
  const pathname = usePathname()
  const isSuper = adminRole === 'SUPER_ADMIN'
  const isStaff = adminRole === 'STAFF'

  const navGroups: NavGroup[] = [
    {
      label: 'Overview',
      items: [
        { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
      ],
    },
    ...(isStaff
      ? []
      : [
          {
            label: 'Commerce',
            items: [
              { label: 'Orders', href: '/admin/orders', icon: ShoppingBag, badge: 0 },
              { label: 'Products', href: '/admin/products', icon: Package },
              { label: 'Inventory', href: '/admin/inventory', icon: Boxes },
            ],
          },
          {
            label: 'Customers',
            items: [
              { label: 'Customers', href: '/admin/customers', icon: Users },
              { label: 'Reviews', href: '/admin/reviews', icon: Star, badge: 0 },
            ],
          },
          {
            label: 'Marketing',
            items: [
              { label: 'Discounts', href: '/admin/discounts', icon: Tag },
              { label: 'Notifications', href: '/admin/notifications', icon: Bell },
            ],
          },
          {
            label: 'Store',
            items: [
              { label: 'Shipping', href: '/admin/shipping', icon: Truck },
              { label: 'Returns', href: '/admin/returns', icon: RotateCcw },
              { label: 'Content', href: '/admin/content/homepage', icon: FileText },
              { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
            ],
          },
        ]),
    ...(isSuper
      ? [
          {
            label: 'System',
            items: [
              { label: 'Audit Logs', href: '/admin/audit-logs', icon: ScrollText },
              { label: 'Settings', href: '/admin/settings', icon: Settings },
            ],
          },
        ]
      : []),
  ]

  return (
    <div className="flex h-full flex-col bg-[#111827]">
      {/* Logo */}
      <div className="flex items-center gap-2 border-b border-white/10 px-5 py-4">
        <Diamond className="h-5 w-5 text-brand-gold" />
        <div>
          <p className="text-sm font-semibold text-white">Alaree Amour</p>
          <p className="text-[10px] text-gray-400">Admin Panel</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-5">
            <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-widest text-gray-500">
              {group.label}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors',
                    isActive
                      ? 'bg-brand text-white'
                      : 'text-gray-400 hover:bg-white/10 hover:text-white'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <Badge className="h-5 min-w-5 rounded-full bg-red-500 px-1.5 text-[10px] text-white">
                      {item.badge}
                    </Badge>
                  )}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      {/* Admin Profile */}
      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={adminImage ?? undefined} />
            <AvatarFallback className="bg-brand text-[10px] text-white">
              {getInitials(adminName)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium text-white">{adminName}</p>
            <p className="truncate text-xs text-gray-400">{adminEmail}</p>
          </div>
          <Badge
            className={cn(
              'text-[10px] px-1.5 py-0',
              isSuper ? 'bg-brand-gold text-black' : 'bg-brand text-white'
            )}
          >
            {adminRole === 'SUPER_ADMIN' ? 'Super' : adminRole === 'MANAGER' ? 'Manager' : 'Staff'}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => signOut({ callbackUrl: '/' })}
          className="w-full justify-start gap-2 text-gray-400 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  )
}

export default function AdminSidebar(props: AdminSidebarProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-60 lg:block">
        <SidebarContent {...props} />
      </aside>

      {/* Mobile hamburger */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="fixed left-4 top-4 z-50 flex h-8 w-8 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-60 p-0">
          <SidebarContent {...props} />
        </SheetContent>
      </Sheet>
    </>
  )
}
