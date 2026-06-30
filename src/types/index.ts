export interface ProductImage {
  id: string
  url: string
  publicId: string
  order: number
}

export interface ProductVariantData {
  id: string
  color?: string | null
  size?: string | null
  material?: string | null
  sku: string
  price: number
  salePrice?: number | null
  saleStart?: Date | null
  saleEnd?: Date | null
  stock: number
}

export interface ProductWithDetails {
  id: string
  name: string
  slug: string
  description: string
  categoryId: string
  tags: string[]
  status: string
  soldAsPair: boolean
  personalizationEnabled: boolean
  personalizationLabel?: string | null
  giftWrappingEligible: boolean
  occasions: string[]
  salesCount: number
  avgRating: number
  reviewCount: number
  metaTitle?: string | null
  metaDescription?: string | null
  publishedAt?: Date | null
  createdAt: Date
  updatedAt: Date
  category: { id: string; name: string; slug: string }
  variants: ProductVariantData[]
  images: ProductImage[]
  relatedProducts?: ProductWithDetails[]
}

export interface CartItemWithProduct {
  id: string
  productId: string
  variantId: string
  quantity: number
  personalizationText?: string | null
  giftWrap: boolean
  giftMessage?: string | null
  createdAt: Date
  updatedAt: Date
  product: {
    id: string
    name: string
    slug: string
    images: ProductImage[]
  }
  variant: ProductVariantData
}

export interface OrderItemWithProduct {
  id: string
  orderId: string
  productId: string
  variantId: string
  quantity: number
  priceAtTime: number
  personalizationText?: string | null
  giftMessage?: string | null
  giftWrap: boolean
  product: {
    id: string
    name: string
    slug: string
    images: ProductImage[]
  }
  variant: {
    id: string
    color?: string | null
    size?: string | null
    material?: string | null
    sku: string
  }
}

export interface OrderWithItems {
  id: string
  orderNumber: string
  userId?: string | null
  guestEmail?: string | null
  guestName?: string | null
  addressId?: string | null
  shippingAddress: Record<string, unknown>
  paymentMethod: string
  paymentStatus: string
  status: string
  subtotal: number
  discountAmount: number
  shippingAmount: number
  codFee: number
  total: number
  couponCode?: string | null
  giftCardCode?: string | null
  giftCardDiscount: number
  payfastPaymentId?: string | null
  trackingNumber?: string | null
  internalNote?: string | null
  shippingZone: string
  createdAt: Date
  updatedAt: Date
  items: OrderItemWithProduct[]
  returnRequests?: ReturnRequestData[]
  auditLogs?: AuditLogEntry[]
}

export interface AuditLogEntry {
  id: string
  adminId: string
  action: string
  targetType: string
  targetId: string
  note?: string | null
  createdAt: Date
  admin: { id: string; name: string; email: string }
}

export interface ReturnRequestData {
  id: string
  orderId: string
  orderItemId: string
  reason: string
  status: string
  adminNote?: string | null
  createdAt: Date
  updatedAt: Date
}

export interface ReviewWithAuthor {
  id: string
  productId: string
  userId: string
  rating: number
  comment: string
  photos: string[]
  status: string
  replyText?: string | null
  repliedAt?: Date | null
  createdAt: Date
  updatedAt: Date
  user: {
    id: string
    name: string
    image?: string | null
  }
}

export interface CouponValidation {
  valid: boolean
  type?: string
  value?: number
  discountAmount?: number
  message?: string
}

export interface CheckoutFormData {
  addressId?: string
  firstName?: string
  lastName?: string
  phone?: string
  line1?: string
  line2?: string
  city?: string
  province?: string
  saveAddress?: boolean
  paymentMethod: 'PAYFAST' | 'COD'
  couponCode?: string
  giftCardCode?: string
}

export interface PaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  meta?: PaginationMeta
}
