import { sendReactEmail } from '@/lib/mailer'
import PasswordResetEmail from '@/emails/PasswordResetEmail'

export async function sendPasswordResetEmail(
  user: { name: string; email: string },
  resetUrl: string
): Promise<void> {
  await sendReactEmail({
    to: user.email,
    subject: 'Reset your Alaree Amour password',
    react: PasswordResetEmail({ name: user.name, resetUrl }),
  })
}

export async function sendWelcomeEmail(
  user: { name: string; email: string }
): Promise<void> {
  const { default: WelcomeEmail } = await import('@/emails/WelcomeEmail')
  await sendReactEmail({
    to: user.email,
    subject: 'Welcome to Alaree Amour 💍',
    react: WelcomeEmail({ name: user.name }),
  })
}

export async function sendOrderConfirmedEmail(
  order: { id: string; orderNumber: string; subtotal: number; shippingAmount: number; codFee: number; discountAmount?: number; total: number },
  user: { name: string; email: string },
  items?: { name: string; quantity: number; price: number }[]
): Promise<void> {
  const { default: OrderConfirmedEmail } = await import('@/emails/OrderConfirmedEmail')
  await sendReactEmail({
    to: user.email,
    subject: `Order Confirmed — ${order.orderNumber}`,
    react: OrderConfirmedEmail({ order: { ...order, items: items ?? [] }, user }),
  })
}

export async function sendOrderShippedEmail(
  order: { orderNumber: string },
  user: { name: string; email: string },
  trackingNumber: string
): Promise<void> {
  const { default: OrderShippedEmail } = await import('@/emails/OrderShippedEmail')
  await sendReactEmail({
    to: user.email,
    subject: `Your Order Has Shipped — ${order.orderNumber}`,
    react: OrderShippedEmail({ orderNumber: order.orderNumber, trackingNumber, userName: user.name }),
  })
}

export async function sendOrderDeliveredEmail(
  order: { orderNumber: string },
  user: { name: string; email: string }
): Promise<void> {
  const { default: OrderDeliveredEmail } = await import('@/emails/OrderDeliveredEmail')
  await sendReactEmail({
    to: user.email,
    subject: `Your Order Has Been Delivered — ${order.orderNumber}`,
    react: OrderDeliveredEmail({ orderNumber: order.orderNumber, userName: user.name }),
  })
}

export async function sendBackInStockEmail(
  notification: { email: string },
  productName: string
): Promise<void> {
  const { default: BackInStockEmail } = await import('@/emails/BackInStockEmail')
  await sendReactEmail({
    to: notification.email,
    subject: `${productName} is back in stock!`,
    react: BackInStockEmail({ productName, email: notification.email }),
  })
}
