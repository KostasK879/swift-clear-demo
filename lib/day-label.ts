/**
 * Human day labels computed on the server in Europe/London, so Ellie never has to
 * work out a weekday herself. No timezone conversion of the date itself: a
 * YYYY-MM-DD is treated as a calendar date, read at midday UTC.
 */

function at(iso: string): Date {
  return new Date(`${iso}T12:00:00Z`)
}

export function isCalendarDate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false
  const d = at(iso)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso
}

export function londonTodayIso(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(now)
}

function addDays(iso: string, n: number): string {
  const d = at(iso)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** "Friday 18 December" (adds the year only if it differs from today's year). */
export function dayLabel(iso: string, today = londonTodayIso()): string {
  if (!isCalendarDate(iso)) return iso
  const d = at(iso)
  const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' }).format(d)
  const dayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(d)
  const year = iso.slice(0, 4) !== today.slice(0, 4) ? ` ${iso.slice(0, 4)}` : ''
  return `${weekday} ${dayMonth}${year}`
}

/** The next 14 days, for Ellie to pick dates from instead of doing calendar maths. */
export function upcomingDays(today = londonTodayIso(), count = 14): string {
  const out: string[] = []
  for (let i = 0; i < count; i++) {
    const iso = addDays(today, i)
    const tag = i === 0 ? ' (today)' : i === 1 ? ' (tomorrow)' : ''
    out.push(`${dayLabel(iso, today)}${tag} = ${iso}`)
  }
  return out.join('; ')
}
