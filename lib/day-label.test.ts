import assert from 'node:assert/strict'
import test from 'node:test'
import { dayLabel, isCalendarDate, upcomingDays } from './day-label.ts'

test('weekday labels match the calendar', () => {
  assert.equal(dayLabel('2026-12-18', '2026-12-11'), 'Friday 18 December')
  assert.equal(dayLabel('2026-12-14', '2026-12-11'), 'Monday 14 December')
  assert.equal(dayLabel('2026-12-11', '2026-12-11'), 'Friday 11 December')
  assert.equal(dayLabel('2027-01-01', '2026-12-11'), 'Friday 1 January 2027')
})

test('upcoming days list starts today and maps to ISO dates', () => {
  const list = upcomingDays('2026-12-11')
  assert.match(list, /^Friday 11 December \(today\) = 2026-12-11; Saturday 12 December \(tomorrow\) = 2026-12-12/)
  assert.match(list, /Monday 14 December = 2026-12-14/)
  assert.match(list, /Friday 18 December = 2026-12-18/)
})

test('rejects impossible dates', () => {
  assert.equal(isCalendarDate('2026-02-30'), false)
  assert.equal(isCalendarDate('2026-12-14'), true)
})
