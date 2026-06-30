import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Button,
  Preview,
  Hr,
} from '@react-email/components'

interface PasswordResetEmailProps {
  name: string
  resetUrl: string
}

export default function PasswordResetEmail({ name, resetUrl }: PasswordResetEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Reset your Alaree Amour password</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Section style={headerStyle}>
            <Text style={logoStyle}>Alaree Amour</Text>
          </Section>
          <Section style={contentStyle}>
            <Text style={headingStyle}>Reset your password</Text>
            <Text style={textStyle}>Hi {name},</Text>
            <Text style={textStyle}>
              We received a request to reset the password for your Alaree Amour account.
              This link expires in 1 hour.
            </Text>
            <Section style={buttonContainerStyle}>
              <Button href={resetUrl} style={buttonStyle}>
                Reset Password
              </Button>
            </Section>
            <Text style={textStyle}>
              If the button above doesn&apos;t work, copy and paste this URL into your browser:
            </Text>
            <Text style={linkStyle}>{resetUrl}</Text>
            <Hr style={hrStyle} />
            <Text style={footerStyle}>
              If you didn&apos;t request this, you can safely ignore this email. Your password will not be changed.
            </Text>
            <Text style={footerStyle}>
              Alaree Amour — Couple Accessories
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

const bodyStyle = {
  backgroundColor: '#FDFAF7',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  margin: 0,
  padding: 0,
}

const containerStyle = {
  maxWidth: '480px',
  margin: '0 auto',
  padding: '20px 0',
}

const headerStyle = {
  backgroundColor: '#C2185B',
  borderRadius: '8px 8px 0 0',
  padding: '24px',
  textAlign: 'center' as const,
}

const logoStyle = {
  color: '#ffffff',
  fontSize: '20px',
  fontWeight: 700,
  letterSpacing: '-0.3px',
  margin: 0,
}

const contentStyle = {
  backgroundColor: '#ffffff',
  borderRadius: '0 0 8px 8px',
  padding: '32px 24px',
}

const headingStyle = {
  color: '#1C1C1E',
  fontSize: '24px',
  fontWeight: 700,
  margin: '0 0 16px',
}

const textStyle = {
  color: '#6B6B6B',
  fontSize: '14px',
  lineHeight: '1.6',
  margin: '0 0 12px',
}

const buttonContainerStyle = {
  textAlign: 'center' as const,
  margin: '24px 0',
}

const buttonStyle = {
  backgroundColor: '#C2185B',
  borderRadius: '6px',
  color: '#ffffff',
  fontSize: '14px',
  fontWeight: 600,
  padding: '12px 32px',
  textDecoration: 'none',
  display: 'inline-block',
}

const linkStyle = {
  color: '#C2185B',
  fontSize: '12px',
  wordBreak: 'break-all' as const,
  margin: '0 0 16px',
}

const hrStyle = {
  border: 'none',
  borderTop: '1px solid #EDD5CC',
  margin: '24px 0',
}

const footerStyle = {
  color: '#6B6B6B',
  fontSize: '12px',
  margin: '0 0 8px',
}
