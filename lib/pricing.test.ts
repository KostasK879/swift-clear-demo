import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { priceListForPrompt } from './ellie-persona.ts'
import { calculatePrice, formatPrice, serviceSummary } from './pricing.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

test('heating visits are free and the job line has no price', () => {
  assert.equal(calculatePrice({ jobType: 'boiler_breakdown' }), 0)
  assert.equal(formatPrice(0), 'Free visit')
  assert.equal(serviceSummary({ jobType: 'gas_safety_cert', notes: 'Two flats' }), 'Landlord gas safety certificate. Two flats')
})

test('the chat service list and the phone prompt do not quote waste prices', () => {
  const list = priceListForPrompt()
  assert.match(list, /Boiler service/)
  assert.match(list, /Never quote a price|free/i)
  assert.equal(list.includes('£'), false)
  assert.equal(list.toLowerCase().includes('junk'), false)

  const page = readFileSync(join(root, 'app/page.tsx'), 'utf8')
  assert.match(page, /BRAND_NAME/)
  assert.match(page, /GAS_EMERGENCY_NUMBER/)
  assert.equal(page.includes('Swift Clear'), false)
  assert.equal(page.includes('Kent'), false)

  const prompt = JSON.parse(readFileSync(join(root, 'vapi/assistant.json'), 'utf8')).model
    .messages[0].content as string
  assert.match(prompt, /Never quote a price/)
  assert.equal(prompt.includes('£'), false)
})
