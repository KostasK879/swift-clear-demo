import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { summariseCall } from './call-summary.ts'
import { GREETING, isGibberish, reply } from './chatbot.ts'
import {
  bookedOwnerText,
  GIBBERISH_REPLY,
  missedOwnerText,
  UNCLEAR_REPLIES,
  WEBSITE_GREETING,
  WEBSITE_TEASER,
} from './ellie-copy.ts'
import { publicPhoneNumber } from './site-phone.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

test('website chat opens with a conversation, not a menu', () => {
  assert.equal(GREETING.text, WEBSITE_GREETING)
  assert.equal(GREETING.chips, undefined)
  assert.match(GREETING.text, /I'm Ellie, the AI assistant/)
  assert.match(GREETING.text, /How can I help with your heating\?/)
  assert.equal(reply('hello').text, WEBSITE_GREETING)
  assert.equal(reply('hello').chips, undefined)
  assert.equal(WEBSITE_TEASER.includes('10 seconds'), false)
  assert.equal(WEBSITE_TEASER.includes('quick price'), false)
  assert.match(WEBSITE_TEASER, /^Hi, it's Ellie/)
})

test('gibberish uses the approved line', () => {
  assert.equal(isGibberish('asdfghjkl'), true)
  assert.equal(isGibberish('qwerty'), true)
  assert.equal(isGibberish('!!!!'), true)
  assert.equal(reply('asdfghjkl').text, GIBBERISH_REPLY)
})

test('unclear replies rotate and do not repeat back to back', () => {
  let last: number | undefined
  const seen: string[] = []
  for (let i = 0; i < UNCLEAR_REPLIES.length; i++) {
    const turn = reply('purple elephant sandwich', { lastUnclear: last })
    assert.equal(turn.text, UNCLEAR_REPLIES[i])
    assert.notEqual(turn.text, seen[seen.length - 1])
    seen.push(turn.text)
    last = turn.unclearIndex
  }
  assert.equal(new Set(seen).size, UNCLEAR_REPLIES.length)
})

test('price questions never quote a figure', () => {
  const turn = reply('how much is a new boiler')
  assert.equal(turn.text.includes('£'), false)
  assert.match(turn.text, /free/i)
})

test('a gas smell points at the national emergency number', () => {
  assert.match(reply('I can smell gas in the kitchen').text, /0800 111 999/)
})

test('the drama number is never shown', () => {
  const previous = process.env.NEXT_PUBLIC_PHONE_NUMBER
  process.env.NEXT_PUBLIC_PHONE_NUMBER = '020 7946 0000'
  assert.equal(publicPhoneNumber(), '')
  assert.equal(reply('what is your phone number').text.includes('7946'), false)
  process.env.NEXT_PUBLIC_PHONE_NUMBER = '020 1234 5678'
  assert.equal(publicPhoneNumber(), '020 1234 5678')
  assert.match(reply('what is your phone number').text, /020 1234 5678/)
  if (previous === undefined) delete process.env.NEXT_PUBLIC_PHONE_NUMBER
  else process.env.NEXT_PUBLIC_PHONE_NUMBER = previous
})

test('owner summary uses the approved wording', () => {
  assert.equal(
    bookedOwnerText({
      name: 'Ada',
      number: '07700900123',
      job: 'boiler service',
      day: '6 Nov',
      slot: '10am',
      postcode: 'SW1A 1AA',
    }),
    'New call: Ada, 07700900123. Wants: boiler service. Booked 6 Nov, 10am at SW1A 1AA.',
  )
  assert.equal(
    missedOwnerText({ name: 'Ada', number: '07700900123', job: 'boiler service' }),
    "Missed booking: Ada, 07700900123 wanted boiler service. Didn't book, worth a call back.",
  )
})

test('an ended call that did not book uses the missed line', () => {
  const summary = summariseCall({
    type: 'end-of-call-report',
    call: { id: 'call_1', customer: { number: '+447700900123' } },
    analysis: { structuredData: { callerName: 'Ada', job: 'boiler service', booked: false } },
  })
  assert.equal(summary.kind, 'missed')
  assert.equal(summary.body, "Missed booking: Ada, +447700900123 wanted boiler service. Didn't book, worth a call back.")
  assert.ok(summary.keys.includes('call:call_1'))
})

test('the synced phone assistant has the booking tools and a safe call ending', () => {
  const assistant = JSON.parse(readFileSync(join(root, 'vapi/assistant.json'), 'utf8'))
  const prompt = assistant.model.messages[0].content as string
  assert.ok(Array.isArray(assistant.model.toolIds) && assistant.model.toolIds.length >= 4)
  assert.ok(prompt.includes('CLOSING THE CALL'))
  assert.ok(prompt.includes('anything else'))
  assert.ok(prompt.includes('Ashcombe Heating'))
  assert.ok(prompt.includes('0800 111 999'))
  assert.deepEqual(assistant.endCallPhrases ?? [], [])
  for (const banned of ['Kent', 'Medway', 'Chatham', 'Swift Clear', 'junk']) assert.ok(!prompt.includes(banned), banned)

  const tools = JSON.parse(readFileSync(join(root, 'vapi/tools.json'), 'utf8')) as Array<{ function: { name: string; parameters: { properties: Record<string, unknown> } } }>
  const create = tools.find((tool) => tool.function.name === 'create_booking')
  assert.ok(create)
  assert.ok(create!.function.parameters.properties.jobType)
  assert.ok(create!.function.parameters.properties.notes)
})
