import assert from 'node:assert/strict'
import test from 'node:test'
import { buildJobDetails, jobSummary, parseJobType, recoverNotesFromAddress } from './jobs.ts'

test('job types parse from aliases', () => {
  assert.equal(parseJobType('boiler breakdown'), 'boiler_breakdown')
  assert.equal(parseJobType('CP12'), 'gas_safety_cert')
  assert.equal(parseJobType('power flush'), 'radiators_powerflush')
})

test('legacy category and loadSize still book as a heating visit', () => {
  const details = buildJobDetails({ category: 'junk', loadSize: 'small' })
  assert.equal(typeof details, 'object')
  if (typeof details === 'string') return
  assert.equal(details.jobType, 'other')
  assert.equal(jobSummary(details), 'Heating visit')
  assert.equal(jobSummary(details).toLowerCase().includes('junk'), false)
})

test('notes and boiler details make a clean job line', () => {
  const details = buildJobDetails({
    jobType: 'boiler_service',
    notes: 'Annual service, Vaillant combi',
    boilerType: 'combi',
    boilerAge: '8 years',
    fuel: 'gas',
  })
  assert.equal(typeof details, 'object')
  if (typeof details === 'string') return
  assert.match(jobSummary(details), /^Boiler service/)
  assert.match(jobSummary(details), /Annual service/)
  assert.equal(jobSummary(details).includes('£'), false)
})

test('a stuffed address prefix is recovered as notes', () => {
  const recovered = recoverNotesFromAddress('Boiler not heating. 12 High Street', '')
  assert.equal(recovered.notes, 'Boiler not heating')
  assert.equal(recovered.address, '12 High Street')
})
