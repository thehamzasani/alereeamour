import { Html, Head, Body, Container, Section, Text, Preview, Hr } from '@react-email/components'

interface OrderShippedEmailProps {
  orderNumber: string
  trackingNumber: string
  userName: string
}

export default function OrderShippedEmail({ orderNumber, trackingNumber, userName }: OrderShippedEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Your order is on the way! 🚚</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Section style={headerStyle}>
            <Text style={logoStyle}>Alaree Amour</Text>
          </Section>
          <Section style={contentStyle}>
            <Text style={headingStyle}>Your order is on the way! 🚚</Text>
            <Text style={textStyle}>Hi {userName},</Text>
            <Text style={textStyle}>
              Good news! Your order <strong>{orderNumber}</strong> has been shipped and is on its way.
            </Text>
            <Section style={trackingStyle}>
              <Text style={trackingLabelStyle}>Tracking Number</Text>
              <Text style={trackingNumberStyle}>{trackingNumber}</Text>
            </Section>
            <Text style={textStyle}>
              Estimated delivery: 2-5 business days depending on your location.
            </Text>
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
const trackingStyle = { backgroundColor: '#F5EFE6', borderRadius: '6px', padding: '16px', margin: '16px 0', textAlign: 'center' as const }
const trackingLabelStyle = { color: '#6B6B6B', fontSize: '12px', margin: '0 0 4px' }
const trackingNumberStyle = { color: '#C2185B', fontSize: '18px', fontWeight: 700, margin: 0, letterSpacing: '1px' }
const hrStyle = { border: 'none', borderTop: '1px solid #EDD5CC', margin: '24px 0' }
const footerStyle = { color: '#6B6B6B', fontSize: '12px', margin: '0 0 8px' }
