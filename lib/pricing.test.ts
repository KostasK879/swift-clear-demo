import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { priceListForPrompt } from './ellie-persona.ts'
import {
  APPLIANCE_PRICES,
  calculatePrice,
  FURNITURE_PRICES,
  LOAD_PRICES,
} from './pricing.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

test('every furniture item is £40, including an unlisted type', () => {
  for (const type of Object.keys(FURNITURE_PRICES)) {
    assert.equal(FURNITURE_PRICES[type], 40, type)
    assert.equal(
      calculatePrice({ category: 'furniture', items: [{ type, quantity: 1 }] }),
      40,
      type,
    )
  }
  assert.equal(
    calculatePrice({
      category: 'furniture',
      items: [
        { type: 'sofa', quantity: 2 },
        { type: 'sideboard', quantity: 1 },
      ],
    }),
    120,
  )
})

test('every appliance is £50, including an unlisted type', () => {
  for (const type of Object.keys(APPLIANCE_PRICES)) {
    assert.equal(APPLIANCE_PRICES[type], 50, type)
  }
  assert.equal(
    calculatePrice({
      category: 'appliances',
      applianceTypes: ['fridge', 'oven', 'microwave'],
    }),
    150,
  )
})

test('load prices start at the homepage from-prices', () => {
  assert.deepEqual(LOAD_PRICES.garden, { small: 50, half: 100, full: 180 })
  assert.deepEqual(LOAD_PRICES.junk, { small: 60, half: 120, full: 200 })
  assert.deepEqual(LOAD_PRICES.rubble, { small: 100, half: 180, full: 300 })
  assert.equal(calculatePrice({ category: 'garden', loadSize: 'small' }), 50)
  assert.equal(calculatePrice({ category: 'garden', loadSize: 'full' }), 180)
  assert.equal(calculatePrice({ category: 'junk', loadSize: 'half' }), 120)
  assert.equal(calculatePrice({ category: 'rubble', loadSize: 'small' }), 100)
  assert.equal(calculatePrice({ category: 'rubble', loadSize: 'full' }), 300)
})

test('the chat price list and the phone prompt match the homepage', () => {
  const list = priceListForPrompt()
  assert.match(list, /Sofa \/ Armchair £40/)
  assert.match(list, /Wardrobe £40/)
  assert.match(list, /Fridge \/ Fridge-Freezer £50/)
  assert.match(list, /Oven \/ Cooker £50/)
  assert.match(list, /Garden waste: Small load £50/)
  assert.match(list, /General junk \(a van load, not a whole house\): Small load £60/)
  assert.match(list, /Builders' rubble: Small load £100/)
  assert.equal(list.includes('£70'), false)
  assert.equal(list.includes('£80'), false)
  assert.equal(list.includes('£65'), false)
  assert.equal(list.includes('£55'), false)

  const page = readFileSync(join(root, 'app/page.tsx'), 'utf8')
  assert.match(page, /from: '£40 per item'/)
  assert.match(page, /from: 'From £50'/)
  assert.match(page, /from: 'From £100'/)
  assert.match(page, /from: 'From £60'/)
  assert.match(page, /from: '£50 per item'/)

  const prompt = JSON.parse(readFileSync(join(root, 'vapi/assistant.json'), 'utf8')).model
    .messages[0].content as string
  assert.match(prompt, /sofa or armchair £40/)
  assert.match(prompt, /wardrobe £40/)
  assert.match(prompt, /mattress £40/)
  assert.match(prompt, /other items £40 each/)
  assert.match(prompt, /fridge or fridge-freezer £50/)
  assert.match(prompt, /washing machine £50/)
  assert.match(prompt, /oven or cooker £50/)
  assert.match(prompt, /other appliances £50 each/)
  assert.match(prompt, /Garden waste \(loads\): small £50, half £100, full £180/)
  assert.match(prompt, /Builders' rubble \(loads\): small £100, half £180, full £300/)
  assert.match(prompt, /General junk \/ house or office clearance \(loads\): small £60, half £120, full £200/)
  for (const stale of ['£70', '£80', '£65', '£55', 'seventy pounds']) {
    assert.equal(prompt.includes(stale), false, stale)
  }
})
