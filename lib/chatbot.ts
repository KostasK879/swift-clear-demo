import {
  GAS_EMERGENCY_REPLY,
  GIBBERISH_REPLY,
  nextUnclearIndex,
  UNCLEAR_REPLIES,
  WEBSITE_GREETING,
} from './ellie-copy'
import { publicPhoneNumber } from './site-phone'

export type Reply = { text: string; chips?: string[]; link?: { href: string; label: string }; unclearIndex?: number }

export const GREETING: Reply = {
  text: WEBSITE_GREETING,
}

const QUOTE = { href: '/quote', label: 'Book a free visit →' }
const FALLBACK_CHIPS = ['Boiler breakdown', 'Boiler service', 'Book a visit']

const has = (s: string, ...w: string[]) => w.some((x) => s.includes(x))

function withNumber(whenSet: (number: string) => string, whenUnset: string): string {
  const number = publicPhoneNumber()
  return number ? whenSet(number) : whenUnset
}

function wantsHuman(s: string): boolean {
  return has(
    s,
    'representative',
    'real person',
    'real human',
    'human',
    'manager',
    'operator',
    'customer service',
    'customer support',
    'talk to someone',
    'speak to someone',
    'talk to a',
    'speak to a',
    'talk to the',
    'speak to the',
    'talk to person',
    'speak to person',
    'put me through',
    'transfer me',
    'live agent',
    'live person',
    'staff',
    'advisor',
  ) || (has(s, 'talk to', 'speak to', 'speak with', 'talk with') && has(s, 'someone', 'somebody', 'person', 'human', 'agent', 'team', 'rep'))
}

function isGasEmergency(s: string): boolean {
  return has(s, 'smell gas', 'gas leak', 'gas emergency', 'leaking gas', 'gas is leaking')
}

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']

function isKeyboardMash(token: string): boolean {
  if (token.length < 4) return false
  if (KEY_ROWS.some((row) => row.includes(token))) return true
  let steps = 0
  for (let i = 1; i < token.length; i++) {
    const prev = token[i - 1]
    const curr = token[i]
    const rowA = KEY_ROWS.findIndex((row) => row.includes(prev))
    const rowB = KEY_ROWS.findIndex((row) => row.includes(curr))
    if (rowA === -1 || rowB === -1 || rowA !== rowB) continue
    if (Math.abs(KEY_ROWS[rowA].indexOf(prev) - KEY_ROWS[rowB].indexOf(curr)) <= 2) steps++
  }
  return steps >= token.length - 2
}

function looksLikeRealWord(token: string): boolean {
  if (token.length < 2) return false
  if (!/[aeiouy]/.test(token)) return false
  if (/^(.)\1+$/.test(token)) return false
  if (isKeyboardMash(token)) return false
  return true
}

/** True when the visitor typed no real words (keyboard mash, symbols, repeated characters). */
export function isGibberish(raw: string): boolean {
  const s = raw.toLowerCase().trim()
  if (!s) return false
  const tokens = s.split(/[^a-z]+/).filter(Boolean)
  if (tokens.length === 0) return true
  return tokens.every((token) => !looksLikeRealWord(token))
}

/**
 * Keyword receptionist. Used when no AI key is set, and if the model call fails.
 * Pass lastUnclear so the "didn't follow" lines rotate and never repeat back to back.
 */
export function reply(input: string, opts?: { lastUnclear?: number }): Reply {
  const s = input.toLowerCase().trim()

  if (isGasEmergency(s)) return { text: GAS_EMERGENCY_REPLY }

  if (wantsHuman(s) || has(s, 'phone', 'call me', 'phone number', 'your number', 'contact number')) {
    return {
      text: withNumber(
        (number) => `Of course. You can reach the team on ${number}. Happy to keep helping here too if you'd like to book a visit.`,
        'The phone line is not connected on this demo yet. Happy to keep helping here if you would like to book a visit.',
      ),
      link: QUOTE,
      chips: ['Boiler breakdown', 'Book a visit'],
    }
  }

  if (has(s, 'complaint', 'complain', 'unhappy', 'refund', 'terrible', 'awful', 'disgusted', 'ripoff', 'rip-off')) {
    return {
      text: withNumber(
        (number) => `Sorry to hear that. Please call us on ${number} and ask for the duty manager. You can also leave details on the booking form and we'll call you back.`,
        "Sorry to hear that. Leave details on the booking form and we'll call you back. Ask for the duty manager.",
      ),
      link: QUOTE,
    }
  }

  if (has(s, 'cancel', 'cancellation', 'postpone', 'reschedule', 'change my booking', 'change booking')) {
    return {
      text: withNumber(
        (number) => `No problem. Call ${number} with your booking reference and we'll cancel or move it. Same-day changes are usually fine if the engineer hasn't left yet.`,
        "No problem. Leave your booking reference on the booking form and we'll cancel or move it. Same-day changes are usually fine if the engineer hasn't left yet.",
      ),
      chips: ['Book a visit', 'Boiler service'],
    }
  }

  if (has(s, 'hello', 'hi ', 'hey') && s.length < 12) return GREETING
  if (s === 'hi' || s === 'hello' || s === 'hey') return GREETING

  if (has(s, 'price', 'cost', 'how much', 'quote', 'get a price')) {
    return {
      text: 'Surveys and engineer visits are free. We quote after we have seen the job, so I will not guess a figure. Shall I book a visit?',
      link: QUOTE,
      chips: FALLBACK_CHIPS,
    }
  }

  if (has(s, 'book', 'visit', 'survey', 'appointment')) {
    return { text: 'Easiest way is the booking form: pick the job, choose a slot, and we will confirm. Surveys and visits are free.', link: QUOTE }
  }
  if (has(s, 'same day', 'same-day', 'today', 'tomorrow', 'urgent', 'how soon', 'when', 'no heating', 'no hot water', 'breakdown')) {
    return { text: 'If there is a slot free we can often get an engineer out quickly. Pick a time on the booking form and you will see live availability. If you smell gas, call 0800 111 999 first.', link: QUOTE, chips: ['Boiler breakdown'] }
  }
  if (has(s, 'service', 'annual service', 'boiler service')) {
    return { text: 'Yes, we service boilers. The visit is free to book, and the engineer will confirm the service on the day. Shall I point you at a slot?', link: QUOTE }
  }
  if (has(s, 'new boiler', 'replace', 'replacement', 'install a boiler', 'boiler install')) {
    return { text: 'We install and replace boilers. A survey visit is free, and we quote after we have seen the property. Shall I book that in?', link: QUOTE }
  }
  if (has(s, 'gas safety', 'cp12', 'landlord', 'certificate')) {
    return { text: 'Yes, we do landlord gas safety certificates. Tell us the property and we will book an engineer. The visit is arranged first, with no price quoted on the phone.', link: QUOTE }
  }
  if (has(s, 'heat pump', 'heatpump', 'air source')) {
    return { text: 'We install heat pumps. A survey visit is free, and we quote after we have seen the property.', link: QUOTE }
  }
  if (has(s, 'radiator', 'power flush', 'powerflush', 'power-flush')) {
    return { text: 'Yes, we do radiators and power flushing. Book a visit and the engineer will confirm what the system needs.', link: QUOTE }
  }
  if (has(s, 'thermostat', 'nest', 'hive', 'smart')) {
    return { text: 'Yes, we fit smart thermostats. Book a visit and we will confirm a time that suits.', link: QUOTE }
  }
  if (has(s, 'accept', 'what do you', 'services') || (has(s, 'do you') && has(s, 'what', 'can you'))) {
    return { text: 'We install and repair boilers, service them, issue landlord gas safety certificates, fit heat pumps, sort radiators and power flushing, and fit smart thermostats. Surveys and visits are free.', chips: FALLBACK_CHIPS }
  }
  if (has(s, 'insured', 'licen', 'gas safe', 'legal')) {
    return { text: 'Our engineers are Gas Safe registered, and the firm is fully insured. Happy to book a visit if that helps.' }
  }
  if (has(s, 'phone', 'call', 'number', 'speak', 'contact')) {
    return {
      text: withNumber(
        (number) => `You can ring the team on ${number}, or leave your number via the booking form and we will call you back.`,
        'The phone line is not connected on this demo yet. Leave your number via the booking form and we will call you back.',
      ),
      link: QUOTE,
    }
  }
  if (has(s, 'thank', 'thanks', 'cheers')) return { text: "You're welcome. Anything else I can help with?" }

  if (isGibberish(s)) {
    return { text: GIBBERISH_REPLY, chips: FALLBACK_CHIPS }
  }

  const unclearIndex = nextUnclearIndex(opts?.lastUnclear)
  return { text: UNCLEAR_REPLIES[unclearIndex], chips: FALLBACK_CHIPS, unclearIndex }
}
