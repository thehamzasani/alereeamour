import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)
  const diffWeeks = Math.floor(diffDays / 7)
  const diffMonths = Math.floor(diffDays / 30)

  if (diffSecs < 60) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  if (diffWeeks < 4) return `${diffWeeks}w ago`
  return formatDate(d)
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text
  return text.slice(0, length).trimEnd() + '...'
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

const AVATAR_COLORS = [
  '#C2185B', '#D4AF37', '#4CAF82', '#E53935',
  '#7B1FA2', '#F57C00', '#0288D1', '#455A64',
]

export function getAvatarColor(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

const ORDER_STATUS_COLOR_MAP: Record<string, string> = {
  PENDING_PAYMENT: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
  PAID: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  COD_PENDING: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  PROCESSING: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  SHIPPED: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  DELIVERED: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  CANCELLED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  REFUNDED: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
}

export function getOrderStatusColor(status: string): string {
  return ORDER_STATUS_COLOR_MAP[status] ?? 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
}

const PAYMENT_STATUS_COLOR_MAP: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  PAID: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  FAILED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  REFUNDED: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
}

export function getPaymentStatusColor(status: string): string {
  return PAYMENT_STATUS_COLOR_MAP[status] ?? 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
}

export function isSaleActive(variant: {
  salePrice?: number | null
  saleStart?: Date | null
  saleEnd?: Date | null
}): boolean {
  if (!variant.salePrice) return false
  const now = new Date()
  if (variant.saleStart && now < variant.saleStart) return false
  if (variant.saleEnd && now > variant.saleEnd) return false
  return true
}

export function getEffectivePrice(variant: {
  price: number
  salePrice?: number | null
  saleStart?: Date | null
  saleEnd?: Date | null
}): number {
  return isSaleActive(variant) ? variant.salePrice! : variant.price
}
