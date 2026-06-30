import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { sendEmail } from '@/lib/mailer'

function generateGiftCardCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = ''
  for (let i = 0; i < 16; i++) {
    if (i > 0 && i % 4 === 0) code += '-'
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

function buildGiftCardEmailHtml(recipientName: string, senderName: string, amount: number, code: string, message?: string): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const giftCardUrl = `${appUrl}/gift-cards?code=${code}`
  const messageHtml = message
    ? `<p style="font-style:italic;color:#6B6B6B;font-size:14px;padding:12px;background:#F5EFE6;border-radius:6px">&ldquo;${message}&rdquo;</p>`
    : ''

  return `
    <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px">
      <div style="background:#C2185B;border-radius:8px 8px 0 0;padding:24px;text-align:center">
        <h1 style="color:#fff;font-size:20px;margin:0">Alaree Amour</h1>
      </div>
      <div style="background:#fff;border-radius:0 0 8px 8px;padding:32px">
        <p style="font-size:16px;color:#1C1C1E">Hi ${recipientName},</p>
        <p style="font-size:14px;color:#6B6B6B">
          ${senderName} has sent you a gift card worth
          <strong>PKR ${amount.toLocaleString('en-PK')}</strong>!
        </p>
        ${messageHtml}
        <p style="font-size:14px;color:#6B6B6B">
          Use code:
          <strong style="color:#C2185B;font-size:18px;letter-spacing:2px">${code}</strong>
        </p>
        <p style="font-size:14px;color:#6B6B6B">
          <a href="${giftCardUrl}" style="color:#C2185B">Shop now</a>
          and enter the code at checkout.
        </p>
        <hr style="border:none;border-top:1px solid #EDD5CC;margin:24px 0" />
        <p style="color:#6B6B6B;font-size:12px;margin:0">Alaree Amour — Couple Accessories</p>
      </div>
    </div>
  `
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { recipientEmail, recipientName, senderName, amount, message } = body

    if (!recipientEmail || !recipientName || !senderName || !amount) {
      return NextResponse.json({ success: false, error: 'recipientEmail, recipientName, senderName, and amount are required' }, { status: 400 })
    }

    if (amount < 200 || amount > 10000) {
      return NextResponse.json({ success: false, error: 'Amount must be between PKR 200 and PKR 10,000' }, { status: 400 })
    }

    if (message && message.length > 150) {
      return NextResponse.json({ success: false, error: 'Message must be at most 150 characters' }, { status: 400 })
    }

    const code = generateGiftCardCode()

    const giftCard = await db.giftCard.create({
      data: {
        code,
        originalAmount: amount,
        currentBalance: amount,
        purchasedByEmail: session.user.email ?? undefined,
        recipientEmail,
        recipientName,
        senderName,
        message: message ?? null,
      },
    })

    // Send gift card email (non-blocking)
    try {
      const html = buildGiftCardEmailHtml(recipientName, senderName, amount, code, message ?? undefined)
      await sendEmail({
        to: recipientEmail,
        subject: `${senderName} sent you a gift card from Alaree Amour! 🎁`,
        html,
      })
    } catch {
      console.error('Failed to send gift card email')
    }

    return NextResponse.json({ success: true, data: { giftCard } }, { status: 201 })
  } catch (error) {
    console.error('Gift card POST error:', error)
    return NextResponse.json({ success: false, error: 'Failed to create gift card' }, { status: 500 })
  }
}
