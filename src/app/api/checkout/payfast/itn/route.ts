import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyITNSignature } from '@/lib/payfast'
import { sendOrderConfirmedEmail } from '@/lib/emails'

export async function POST(request: NextRequest) {
  try {
    const text = await request.text()
    const params = new URLSearchParams(text)
    const itnData: Record<string, string> = {}
    params.forEach((value, key) => {
      itnData[key] = value
    })

    // Verify signature
    if (!verifyITNSignature(itnData)) {
      console.error('PayFast ITN: Invalid signature')
      return new NextResponse('Invalid signature', { status: 400 })
    }

    const { m_payment_id, payment_status, pf_payment_id } = itnData

    if (!m_payment_id) {
      console.error('PayFast ITN: No m_payment_id')
      return new NextResponse('Missing order ID', { status: 400 })
    }

    const order = await db.order.findUnique({ where: { id: m_payment_id } })
    if (!order) {
      console.error(`PayFast ITN: Order not found ${m_payment_id}`)
      return new NextResponse('Order not found', { status: 400 })
    }

    if (payment_status === 'COMPLETE') {
      await db.order.update({
        where: { id: order.id },
        data: {
          status: 'PAID',
          paymentStatus: 'PAID',
          payfastPaymentId: pf_payment_id ?? null,
        },
      })

      // Send confirmation email
      try {
        const userEmail = order.userId
          ? (await db.user.findUnique({ where: { id: order.userId } }))?.email
          : order.guestEmail
        const userName = order.userId
          ? (await db.user.findUnique({ where: { id: order.userId } }))?.name
          : order.guestName

        if (userEmail) {
          const items = await db.orderItem.findMany({
            where: { orderId: order.id },
            include: { product: { select: { name: true } } },
          })

          await sendOrderConfirmedEmail(
            {
              id: order.id,
              orderNumber: order.orderNumber,
              subtotal: order.subtotal,
              shippingAmount: order.shippingAmount,
              codFee: order.codFee,
              total: order.total,
            },
            { name: userName ?? 'Customer', email: userEmail },
            items.map((item) => ({
              name: item.product.name,
              quantity: item.quantity,
              price: item.priceAtTime,
            }))
          )
        }
      } catch {
        console.error('PayFast ITN: Failed to send confirmation email')
      }
    }

    return new NextResponse('OK', { status: 200 })
  } catch (error) {
    console.error('PayFast ITN error:', error)
    return new NextResponse('Error', { status: 500 })
  }
}
