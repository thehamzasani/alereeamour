import nodemailer from 'nodemailer'
import { Resend } from 'resend'
import type { ReactElement } from 'react'

let nodemailerTransporter: nodemailer.Transporter | null = null

function getNodemailerTransporter() {
  if (nodemailerTransporter) return nodemailerTransporter
  nodemailerTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })
  return nodemailerTransporter
}

let resendClient: Resend | null = null

function getResendClient() {
  if (resendClient) return resendClient
  if (!process.env.RESEND_API_KEY) return null
  resendClient = new Resend(process.env.RESEND_API_KEY)
  return resendClient
}

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string
  subject: string
  html: string
}): Promise<void> {
  const from = process.env.EMAIL_FROM || 'Alaree Amour <hello@alareeamour.pk>'

  try {
    if (process.env.NODE_ENV === 'production' && process.env.RESEND_API_KEY) {
      const resend = getResendClient()
      if (!resend) throw new Error('Resend not configured')
      await resend.emails.send({ from, to, subject, html })
    } else {
      const transporter = getNodemailerTransporter()
      await transporter.sendMail({ from, to, subject, html })
    }
  } catch (error) {
    console.error('Failed to send email:', error)
  }
}

export async function sendReactEmail({
  to,
  subject,
  react,
}: {
  to: string
  subject: string
  react: ReactElement
}): Promise<void> {
  const { render } = await import('@react-email/components')
  const html = render(react)
  await sendEmail({ to, subject, html })
}
