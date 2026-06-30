import { Html, Head, Body, Container, Section, Text, Button, Preview, Hr } from '@react-email/components'

interface ItemData {
  name: string
  quantity: number
  price: number
}

interface OrderConfirmedEmailProps {
  order: {
    id: string
    orderNumber: string
    items: ItemData[]
    subtotal: number
    shippingAmount: number
    codFee: number
    discountAmount?: number
    total: number
  }
  user: { name: string }
}

export default function OrderConfirmedEmail({ order, user }: OrderConfirmedEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Your order is confirmed! 🎉</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Section style={headerStyle}>
            <Text style={logoStyle}>Alaree Amour</Text>
          </Section>
          <Section style={contentStyle}>
            <Text style={headingStyle}>Your order is confirmed! 🎉</Text>
            <Text style={textStyle}>Hi {user.name},</Text>
            <Text style={textStyle}>
              Thank you for your order! Your order number is <strong>{order.orderNumber}</strong>.
            </Text>
            {order.items.length > 0 && (
              <Section style={itemsTableStyle}>
                <Text style={sectionTitleStyle}>Items</Text>
                {order.items.map((item, idx) => (
                  <Section key={idx} style={itemRowStyle}>
                    <Text style={itemNameStyle}>{item.name}</Text>
                    <Text style={itemQtyStyle}>Qty: {item.quantity}</Text>
                    <Text style={itemPriceStyle}>PKR {item.price.toLocaleString()}</Text>
                  </Section>
                ))}
              </Section>
            )}
            <Section style={totalSectionStyle}>
              <Text style={totalRowStyle}>
                <span>Subtotal</span>
                <span>PKR {order.subtotal.toLocaleString()}</span>
              </Text>
              {order.discountAmount ? (
                <Text style={totalRowStyle}>
                  <span>Discount</span>
                  <span>-PKR {order.discountAmount.toLocaleString()}</span>
                </Text>
              ) : null}
              <Text style={totalRowStyle}>
                <span>Shipping</span>
                <span>{order.shippingAmount > 0 ? `PKR ${order.shippingAmount.toLocaleString()}` : 'FREE'}</span>
              </Text>
              {order.codFee > 0 && (
                <Text style={totalRowStyle}>
                  <span>COD Fee</span>
                  <span>PKR {order.codFee.toLocaleString()}</span>
                </Text>
              )}
              <Text style={grandTotalStyle}>
                <span>Total</span>
                <span>PKR {order.total.toLocaleString()}</span>
              </Text>
            </Section>
            <Section style={buttonContainerStyle}>
              <Button href={`${process.env.NEXT_PUBLIC_APP_URL}/account/orders/${order.id}`} style={buttonStyle}>
                Track Your Order
              </Button>
            </Section>
            <Hr style={hrStyle} />
            <Text style={footerStyle}>Alaree Amour — Couple Accessories</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

const bodyStyle = { backgroundColor: '#FDFAF7', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', margin: 0, padding: 0 }
const containerStyle = { maxWidth: '480px', margin: '0 auto', padding: '20px 0' }
const headerStyle = { backgroundColor: '#C2185B', borderRadius: '8px 8px 0 0', padding: '24px', textAlign: 'center' as const }
const logoStyle = { color: '#ffffff', fontSize: '20px', fontWeight: 700, letterSpacing: '-0.3px', margin: 0 }
const contentStyle = { backgroundColor: '#ffffff', borderRadius: '0 0 8px 8px', padding: '32px 24px' }
const headingStyle = { color: '#1C1C1E', fontSize: '24px', fontWeight: 700, margin: '0 0 16px' }
const textStyle = { color: '#6B6B6B', fontSize: '14px', lineHeight: '1.6', margin: '0 0 12px' }
const itemsTableStyle = { margin: '16px 0', borderTop: '1px solid #EDD5CC', borderBottom: '1px solid #EDD5CC', padding: '12px 0' }
const sectionTitleStyle = { color: '#1C1C1E', fontSize: '14px', fontWeight: 600, margin: '0 0 8px' }
const itemRowStyle = { display: 'flex' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, padding: '4px 0' }
const itemNameStyle = { color: '#1C1C1E', fontSize: '13px', margin: 0, flex: 1 }
const itemQtyStyle = { color: '#6B6B6B', fontSize: '12px', margin: '0 12px', minWidth: 40 }
const itemPriceStyle = { color: '#1C1C1E', fontSize: '13px', fontWeight: 600, margin: 0, minWidth: 60, textAlign: 'right' as const }
const totalSectionStyle = { margin: '16px 0' }
const totalRowStyle = { display: 'flex' as const, justifyContent: 'space-between' as const, color: '#6B6B6B', fontSize: '13px', margin: '4px 0' }
const grandTotalStyle = { display: 'flex' as const, justifyContent: 'space-between' as const, color: '#C2185B', fontSize: '16px', fontWeight: 700, margin: '8px 0', padding: '8px 0', borderTop: '1px solid #EDD5CC' }
const buttonContainerStyle = { textAlign: 'center' as const, margin: '24px 0' }
const buttonStyle = { backgroundColor: '#C2185B', borderRadius: '6px', color: '#ffffff', fontSize: '14px', fontWeight: 600, padding: '12px 32px', textDecoration: 'none', display: 'inline-block' }
const hrStyle = { border: 'none', borderTop: '1px solid #EDD5CC', margin: '24px 0' }
const footerStyle = { color: '#6B6B6B', fontSize: '12px', margin: '0 0 8px' }
