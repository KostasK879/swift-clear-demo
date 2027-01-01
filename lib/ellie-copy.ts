/**
 * Approved Ellie wording for Ashcombe Heating & Gas.
 * Sequencer wires these strings into chat, the phone prompt, and owner texts.
 */

import { BRAND_NAME, GAS_EMERGENCY_LINE } from './brand'

/** Website chat opening. Matches the phone greeting, and says she is an AI. */
export const WEBSITE_GREETING =
  `Hi, thanks for getting in touch with ${BRAND_NAME}, I'm Ellie, the AI assistant. How can I help with your heating?`

/** Delayed nudge beside the closed chat. A person, not a timer. */
export const WEBSITE_TEASER = "Hi, it's Ellie. How can I help with your heating?"

export const GIBBERISH_REPLY =
  'Ha, I think the keyboard got away from you there. Is it the boiler, a service, or something else?'

export const UNCLEAR_REPLIES = [
  "Sorry, I didn't quite follow that. Is it a boiler breakdown, a service, or a new boiler quote?",
  "Not sure I caught that one. Tell me what's going on with the heating and I'll book a visit.",
  "Hmm, lost me a bit there! What's the job? No heating, a service, or a gas safety certificate?",
  "Bear with me, I'm better with specifics. Is the boiler playing up, or are you looking to replace it?",
] as const

/** Website chat personality brief, used when a real model is connected. */
export const CHAT_PERSONALITY =
  `You're the friendly person on the ${BRAND_NAME} website. Talk like a helpful local heating firm, not a menu. Short replies, one question at a time. React to what they said before you answer ("Oh, no heating this morning? We'll get someone out."). Surveys and visits are free. Never quote a price. If you don't know, say so and offer a callback.`

export const REACT_EXAMPLE = 'Oh, no heating this morning? We can get an engineer out.'

export const MISHEARD_LINE = 'Sorry, you broke up a bit there, say that again?'

export const POSTCODE_ASK = "And what's the postcode for the property?"

export const FREE_VISIT_LINE =
  'Surveys and engineer visits are free. Do not quote a price. Book a visit with create_booking.'

export const GAS_EMERGENCY_REPLY = GAS_EMERGENCY_LINE

export function nextUnclearIndex(last: number | undefined): number {
  if (last == null || !Number.isInteger(last) || last < 0 || last >= UNCLEAR_REPLIES.length) return 0
  return (last + 1) % UNCLEAR_REPLIES.length
}

function tidy(value: string, fallback: string): string {
  const cleaned = value.replace(/\s+/g, ' ').trim()
  return cleaned || fallback
}

/** "New call: [Name], [number]. Wants: [job]. Booked [day, slot] at [postcode]." */
export function bookedOwnerText(input: {
  name: string
  number: string
  job: string
  price?: string | number
  day: string
  slot: string
  postcode: string
}): string {
  return `New call: ${tidy(input.name, 'Unknown')}, ${tidy(input.number, 'unknown number')}. Wants: ${tidy(input.job, 'something unclear')}. Booked ${tidy(input.day, 'unconfirmed day')}, ${tidy(input.slot, 'unconfirmed slot')} at ${tidy(input.postcode, 'postcode not given')}.`
}

/** "Missed booking: [Name], [number] wanted [job]. Didn't book, worth a call back." */
export function missedOwnerText(input: { name: string; number: string; job: string }): string {
  return `Missed booking: ${tidy(input.name, 'Unknown')}, ${tidy(input.number, 'unknown number')} wanted ${tidy(input.job, 'something unclear')}. Didn't book, worth a call back.`
}

export function fitSms(body: string, max = 320): string {
  const text = body.replace(/\s+/g, ' ').trim()
  if (text.length <= max) return text
  return `${text.slice(0, max - 1).trimEnd()}…`
}
