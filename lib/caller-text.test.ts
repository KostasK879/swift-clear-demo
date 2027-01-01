import assert from 'node:assert/strict'
import test from 'node:test'
import { bookingConfirmationText, pickTextRecipient } from './caller-text.ts'
import { sendSms, smsLogsInsteadOfSending, toE164 } from './sms.ts'

test('recipient defaults to the number they are calling from, UK and US', () => {
  assert.deepEqual(pickTextRecipient({ callerNumber: '+447700900123', contactNumber: '07911 123456' }), { to: '+447700900123', source: 'caller-id' })
  assert.deepEqual(pickTextRecipient({ callerNumber: '+15592967212' }), { to: '+15592967212', source: 'caller-id' })
})

test('recipient honours an explicit different number, and falls back to the spoken one', () => {
  assert.deepEqual(pickTextRecipient({ requested: '07911 123456', callerNumber: '+447700900123' }), { to: '+447911123456', source: 'requested' })
  assert.deepEqual(pickTextRecipient({ callerNumber: 'anonymous', contactNumber: '07911123456' }), { to: '+447911123456', source: 'contact' })
  assert.equal(pickTextRecipient({ callerNumber: 'anonymous' }), null)
  assert.equal(toE164('+447700900123'), '+447700900123')
})

test('confirmation text is short, casual and has the details', () => {
  const t = bookingConfirmationText({ name: 'Sam Test', job: 'Boiler service', date: '2026-12-15', slot: '10am', ref: 'EEA52C52' })
  assert.match(t, /^Ashcombe Heating & Gas: Hi Sam,/)
  assert.match(t, /Tue 15 Dec/)
  assert.match(t, /10am/)
  assert.match(t, /Free visit/)
  assert.match(t, /Ref EEA52C52/)
  assert.equal(t.includes('£'), false)
  assert.ok(t.length <= 180, `too long: ${t.length}`)
  assert.doesNotMatch(t, /Kent|Medway|Chatham|—|junk|Swift Clear/)
})

test('sendSms logs without Twilio creds, and posts to Twilio with them (DEMO_MODE does not block)', async () => {
  const saved = { ...process.env }
  const realFetch = globalThis.fetch
  try {
    delete process.env.TWILIO_ACCOUNT_SID
    delete process.env.TWILIO_AUTH_TOKEN
    delete process.env.TWILIO_FROM_NUMBER
    process.env.DEMO_MODE = '1'
    assert.equal(smsLogsInsteadOfSending(), true)
    assert.equal((await sendSms('+447700900123', 'hi')).delivery, 'demo')

    process.env.TWILIO_ACCOUNT_SID = 'ACtest'
    process.env.TWILIO_AUTH_TOKEN = 'tok'
    process.env.TWILIO_FROM_NUMBER = 'Ashcombe'
    assert.equal(smsLogsInsteadOfSending(), false)
    let seen: { url: string; body: string } | null = null
    globalThis.fetch = (async (url: string, init: RequestInit) => {
      seen = { url, body: String(init.body) }
      return new Response(JSON.stringify({ sid: 'SM123' }), { status: 201 })
    }) as typeof fetch
    const r = await sendSms('+447700900123', 'hello there')
    assert.equal(r.delivery, 'sent')
    assert.ok(seen)
    const s = seen as unknown as { url: string; body: string }
    assert.match(s.url, /Accounts\/ACtest\/Messages\.json$/)
    const params = new URLSearchParams(s.body)
    assert.equal(params.get('To'), '+447700900123')
    assert.equal(params.get('From'), 'Ashcombe')
    assert.equal(params.get('Body'), 'hello there')

    globalThis.fetch = (async () => new Response(JSON.stringify({ message: 'Permission to send an SMS has not been enabled for the region' }), { status: 400 })) as typeof fetch
    const bad = await sendSms('+447700900123', 'x')
    assert.equal(bad.delivery, 'failed')
    assert.match(bad.detail, /Permission/)
  } finally {
    globalThis.fetch = realFetch
    process.env = saved
  }
})
