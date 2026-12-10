import { toE164 } from './sms'

/** Last four digits only, for telling the caller where the text went. */
export function lastFour(number: string): string {
  return number.replace(/\D/g, '').slice(-4)
}

/**
 * Where the confirmation text goes: a number the caller asked for, else the number
 * they're calling from (Vapi's call.customer.number), else the contact number they gave.
 */
export function pickTextRecipient(input: {
  requested?: string
  callerNumber?: string
  contactNumber?: string
}): { to: string; source: 'requested' | 'caller-id' | 'contact' } | null {
  const candidates: Array<['requested' | 'caller-id' | 'contact', string | undefined]> = [
    ['requested', input.requested],
    ['caller-id', input.callerNumber],
    ['contact', input.contactNumber],
  ]
  for (const [source, raw] of candidates) {
    if (!raw || !raw.trim()) continue
    const to = toE164(raw)
    if (to) return { to, source }
  }
  return null
}

/** Keep SMS in plain GSM characters so it stays one cheap segment. */
function plain(text: string): string {
  return text
    .replace(/[\u2013\u2014]/g, ',')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+,/g, ',')
    .replace(/\s+/g, ' ')
    .trim()
}

/** "Tue 15 Dec" for a YYYY-MM-DD date. */
export function textDay(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso
  const d = new Date(`${iso}T12:00:00Z`)
  const wd = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'Europe/London' }).format(d)
  const dm = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'Europe/London' }).format(d)
  return `${wd} ${dm}`
}

/** Short, casual booking confirmation. One SMS segment in most cases. */
export function bookingConfirmationText(input: {
  name: string
  job: string
  date: string
  slot: string
  price: number | string
  ref: string
}): string {
  const first = input.name.trim().split(/\s+/)[0] || ''
  const hi = first ? `Hi ${first}, ` : ''
  const price = String(input.price).replace(/^£/, '')
  const lowered = plain(input.job).toLowerCase()
  const job = lowered.charAt(0).toUpperCase() + lowered.slice(1)
  return `Swift Clear: ${hi}you're booked in! ${job}, ${textDay(input.date)}, ${input.slot} arrival. £${price} all-in. Ref ${input.ref}. Thanks!`
    .replace(/\s+/g, ' ')
}
