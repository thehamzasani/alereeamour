import crypto from 'crypto'

export const PAYFAST_URL =
  process.env.PAYFAST_SANDBOX === 'true'
    ? 'https://sandbox.payfast.co.za/eng/process'
    : 'https://www.payfast.co.za/eng/process'

export function generateSignature(payload: Record<string, string>): string {
  const keys = Object.keys(payload)
    .filter((k) => k !== 'signature')
    .sort()

  const paramString = keys.map((k) => `${k}=${encodeURIComponent(payload[k]).replace(/%20/g, '+')}`).join('&')

  let signatureString = paramString
  const passphrase = process.env.PAYFAST_PASSPHRASE
  if (passphrase) {
    signatureString += `&passphrase=${encodeURIComponent(passphrase).replace(/%20/g, '+')}`
  }

  return crypto.createHash('md5').update(signatureString).digest('hex')
}

export function buildPayFastPayload(
  order: { id: string; orderNumber: string; total: number; giftCardDiscount: number },
  user: { name: string; email: string }
): Record<string, string> {
  const amount = (order.total - order.giftCardDiscount).toFixed(2)

  const payload: Record<string, string> = {
    merchant_id: process.env.PAYFAST_MERCHANT_ID!,
    merchant_key: process.env.PAYFAST_MERCHANT_KEY!,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?orderId=${order.id}`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout`,
    notify_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/checkout/payfast/itn`,
    name_first: user.name.split(' ')[0] || '',
    name_last: user.name.split(' ').slice(1).join(' ') || '',
    email_address: user.email,
    m_payment_id: order.id,
    amount,
    item_name: `Alaree Amour Order ${order.orderNumber}`,
    item_description: `Order ${order.orderNumber} from Alaree Amour`,
    custom_int1: '',
    custom_str1: '',
  }

  payload.signature = generateSignature(payload)

  return payload
}

export function verifyITNSignature(itnData: Record<string, string>): boolean {
  const receivedSignature = itnData.signature
  if (!receivedSignature) return false

  const expectedSignature = generateSignature(itnData)

  return receivedSignature.toLowerCase() === expectedSignature.toLowerCase()
}
