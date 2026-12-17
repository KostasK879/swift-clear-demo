import assert from 'node:assert/strict'
import test from 'node:test'
import { NextRequest } from 'next/server'
import { POST } from '../app/api/vapi/route.ts'

function hook(name: string, args: Record<string, unknown>, callId: string, customerNumber?: string) {
  return new NextRequest('http://localhost/api/vapi', {
    method: 'POST',
    body: JSON.stringify({
      message: {
        type: 'tool-calls',
        call: { id: callId, customer: customerNumber ? { number: customerNumber } : undefined },
        toolCallList: [{ id: 't1', function: { name, arguments: JSON.stringify(args) } }],
      },
    }),
  })
}

const booking = { name: 'Sam Test', phone: '07911123456', address: '1 Test Street', postcode: 'SW1A 1AA', date: '2099-12-15', slot: '10am', category: 'garden', loadSize: 'small' }

test('create_booking texts the number the caller is ringing from, via Twilio', async () => {
  const saved = { ...process.env }
  const realFetch = globalThis.fetch
  try {
    process.env.DEMO_MODE = '1'
    process.env.TWILIO_ACCOUNT_SID = 'ACtest'
    process.env.TWILIO_AUTH_TOKEN = 'tok'
    process.env.TWILIO_FROM_NUMBER = '+15550001111'
    delete process.env.VAPI_SECRET
    const posts: URLSearchParams[] = []
    globalThis.fetch = (async (_u: string, init: RequestInit) => {
      posts.push(new URLSearchParams(String(init.body)))
      return new Response(JSON.stringify({ sid: 'SM1' }), { status: 201 })
    }) as typeof fetch

    const res = await POST(hook('create_booking', booking, 'call-a', '+447700900123'))
    const { results } = (await res.json()) as { results: Array<{ result?: string; error?: string }> }
    assert.ok(results[0].result, results[0].error)
    assert.match(results[0].result!, /Booked\. Reference [A-Z0-9]{8}/)
    assert.match(results[0].result!, /has been sent to the number they are calling from, ending 0123/)
    assert.match(results[0].result!, /anything else/)
    const caller = posts.find((p) => p.get('To') === '+447700900123')
    assert.ok(caller, 'text should go to caller ID, not the spoken number')
    assert.match(caller!.get('Body')!, /^Swift Clear: Hi Sam/)
    assert.ok(!posts.some((p) => p.get('To') === '+447911123456'))

    // send_sms with no args does not double up
    const again = await POST(hook('send_sms', {}, 'call-a', '+447700900123'))
    const a = (await again.json()) as { results: Array<{ result?: string }> }
    assert.match(a.results[0].result!, /already sent/)

    // explicit different number is honoured
    posts.length = 0
    await POST(hook('create_booking', { ...booking, slot: '2pm', textNumber: '07911 123456' }, 'call-b', '+447700900123'))
    assert.ok(posts.some((p) => p.get('To') === '+447911123456'))
  } finally {
    globalThis.fetch = realFetch
    process.env = saved
  }
})

test('without Twilio creds the booking still succeeds and Ellie is told no text went', async () => {
  const saved = { ...process.env }
  try {
    process.env.DEMO_MODE = '1'
    delete process.env.TWILIO_ACCOUNT_SID
    delete process.env.TWILIO_AUTH_TOKEN
    delete process.env.TWILIO_FROM_NUMBER
    const res = await POST(hook('create_booking', { ...booking, slot: '4pm' }, 'call-c', '+447700900123'))
    const { results } = (await res.json()) as { results: Array<{ result?: string; error?: string }> }
    assert.match(results[0].result!, /Booked\. Reference/)
    assert.match(results[0].result!, /could not be sent/)
    assert.match(results[0].result!, /do not say a text was sent/)
  } finally {
    process.env = saved
  }
})

test('get_price and create_booking use the homepage rates', async () => {
  process.env.DEMO_MODE = '1'
  delete process.env.VAPI_SECRET

  async function tool(name: string, args: Record<string, unknown>, callId: string) {
    const res = await POST(hook(name, args, callId, '+447700900123'))
    const { results } = (await res.json()) as { results: Array<{ result?: string; error?: string }> }
    return results[0].result ?? results[0].error ?? ''
  }

  const sofa = await tool('get_price', { category: 'furniture', items: [{ type: 'sofa', quantity: 1 }] }, 'call-price-sofa')
  assert.equal(sofa, '1x Sofa / Armchair: £40 all-in (labour, loading, disposal and VAT included).')

  const wardrobe = await tool('get_price', { category: 'furniture', items: [{ type: 'wardrobe', quantity: 2 }] }, 'call-price-wardrobe')
  assert.equal(wardrobe, '2x Wardrobe: £80 all-in (labour, loading, disposal and VAT included).')

  const fridge = await tool('get_price', { category: 'appliances', appliances: ['fridge', 'washing machine'] }, 'call-price-fridge')
  assert.equal(fridge, 'Fridge / Fridge-Freezer, Washing Machine: £100 all-in (labour, loading, disposal and VAT included).')

  const garden = await tool('get_price', { category: 'garden', loadSize: 'small' }, 'call-price-garden')
  assert.match(garden, /Garden waste — Small load \(van quarter-full\): £50 all-in/)

  const junk = await tool('get_price', { category: 'junk', loadSize: 'half' }, 'call-price-junk')
  assert.match(junk, /General junk — Half load: £120 all-in/)

  const rubble = await tool('get_price', { category: 'rubble', loadSize: 'full' }, 'call-price-rubble')
  assert.match(rubble, /Construction rubble — Full load: £300 all-in/)

  const booked = await tool(
    'create_booking',
    {
      name: 'Sam Test',
      phone: '07911123456',
      address: '1 Test Street',
      postcode: 'SW1A 1AA',
      date: '2099-12-16',
      slot: '8am',
      category: 'furniture',
      items: [{ type: 'sofa', quantity: 1 }],
    },
    'call-price-book',
  )
  assert.match(booked, /Price £40\./)
  assert.equal(booked.includes('£70'), false)
})

test('check_availability returns the real weekday and a day list', async () => {
  const res = await POST(hook('check_availability', { date: '2099-12-18' }, 'call-d'))
  const { results } = (await res.json()) as { results: Array<{ result?: string; error?: string }> }
  const out = results[0].result ?? results[0].error ?? ''
  const wd = new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' }).format(new Date('2099-12-18T12:00:00Z'))
  assert.ok(out.startsWith(`${wd} 18 December 2099 (2099-12-18)`), out)
  assert.match(out, /Today is \w+ \d+ \w+/)
  assert.match(out, /Upcoming days:/)
})
