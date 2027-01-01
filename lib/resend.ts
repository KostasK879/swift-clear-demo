import { Resend } from 'resend'
import type { Booking } from '@/types'
import { BRAND_EMAIL, BRAND_FROM, BRAND_NAME } from './brand'
import { jobSummary } from './jobs'
import { phoneDisplay, publicPhoneNumber } from './site-phone'

function fromAddress(): string {
  return process.env.RESEND_FROM || BRAND_FROM
}

export async function sendConfirmationEmail(booking: Booking): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.error('Resend: RESEND_API_KEY is missing; confirmation email not sent')
    return false
  }
  const summary = jobSummary(booking.service_details)

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #1a1a1a;">
      <div style="background: #1C2B3A; padding: 32px; border-radius: 8px 8px 0 0;">
        <h1 style="color: #E08B20; margin: 0; font-size: 28px;">${BRAND_NAME}</h1>
        <p style="color: #c5d0da; margin: 8px 0 0;">Booking Confirmation</p>
      </div>
      <div style="background: #f8f4ee; padding: 32px; border-radius: 0 0 8px 8px; border: 1px solid #e5e0d8;">
        <p style="font-size: 18px;">Hi <strong>${booking.name}</strong>,</p>
        <p>Your visit is booked. Here are the details:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
          <tr><td style="padding: 10px 0; border-bottom: 1px solid #ddd; color: #666;">Job</td><td style="padding: 10px 0; border-bottom: 1px solid #ddd;"><strong>${summary}</strong></td></tr>
          <tr><td style="padding: 10px 0; border-bottom: 1px solid #ddd; color: #666;">Date</td><td style="padding: 10px 0; border-bottom: 1px solid #ddd;"><strong>${booking.date}</strong></td></tr>
          <tr><td style="padding: 10px 0; border-bottom: 1px solid #ddd; color: #666;">Time</td><td style="padding: 10px 0; border-bottom: 1px solid #ddd;"><strong>${booking.time_slot}</strong></td></tr>
          <tr><td style="padding: 10px 0; border-bottom: 1px solid #ddd; color: #666;">Address</td><td style="padding: 10px 0; border-bottom: 1px solid #ddd;"><strong>${booking.address}</strong></td></tr>
          <tr><td style="padding: 10px 0; color: #666;">Visit</td><td style="padding: 10px 0;"><strong style="color: #C45C26; font-size: 20px;">Free survey / engineer visit</strong></td></tr>
        </table>
        <p style="color: #666; font-size: 14px;">Reference: <code>${booking.id.slice(0, 8).toUpperCase()}</code></p>
        <p style="margin-top: 32px;">We'll be in touch if anything changes. See you on the day.</p>
        <p style="color: #666;">The ${BRAND_NAME} Team<br>${publicPhoneNumber() || phoneDisplay()} | ${BRAND_EMAIL}</p>
      </div>
    </div>
  `

  try {
    const resend = new Resend(apiKey)
    const { error } = await resend.emails.send({
      from: fromAddress(),
      to: booking.email,
      subject: `Visit booked: ${booking.date} at ${booking.time_slot}`,
      html,
    })
    if (error) {
      console.error('Resend send failed:', error)
      return false
    }
    return true
  } catch (err) {
    console.error('Resend email error (non-fatal):', err)
    return false
  }
}

export async function sendOwnerCallEmail(input: {
  to: string
  subject: string
  text: string
  html: string
  idempotencyKey?: string
}): Promise<{ sent: boolean; id?: string; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.error('Resend: RESEND_API_KEY is missing; owner call email not sent')
    return { sent: false, error: 'RESEND_API_KEY is missing' }
  }

  try {
    const resend = new Resend(apiKey)
    const { data, error } = await resend.emails.send(
      {
        from: fromAddress(),
        to: input.to,
        subject: input.subject,
        text: input.text,
        html: input.html,
      },
      input.idempotencyKey ? { idempotencyKey: input.idempotencyKey } : undefined,
    )
    if (error) {
      const message = error.message || 'Resend rejected the owner call email'
      console.error('Owner call email failed:', error)
      return { sent: false, error: message }
    }
    return { sent: true, id: data?.id }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Owner call email failed'
    console.error('Owner call email error:', err)
    return { sent: false, error: message }
  }
}
