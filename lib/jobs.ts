import { JOB_TYPES, type JobType, type ServiceDetails } from '@/types'

export const JOB_TYPE_LABELS: Record<JobType, string> = {
  boiler_breakdown: 'Boiler breakdown',
  boiler_service: 'Boiler service',
  new_boiler_quote: 'New boiler quote',
  gas_safety_cert: 'Landlord gas safety certificate',
  heat_pump_quote: 'Heat pump quote',
  radiators_powerflush: 'Radiators and power flushing',
  smart_thermostat: 'Smart thermostat',
  other: 'Heating visit',
}

export const JOB_ASK =
  'Ask what they need: a boiler breakdown, boiler service, new boiler quote, landlord gas safety certificate, heat pump quote, radiators or power flushing, a smart thermostat, or another heating job. Pass jobType and put the details in notes.'

const JOB_ALIASES: Record<string, JobType> = {
  boiler_breakdown: 'boiler_breakdown',
  breakdown: 'boiler_breakdown',
  boiler_repair: 'boiler_breakdown',
  repair: 'boiler_breakdown',
  no_heating: 'boiler_breakdown',
  no_hot_water: 'boiler_breakdown',
  boiler_service: 'boiler_service',
  service: 'boiler_service',
  annual_service: 'boiler_service',
  servicing: 'boiler_service',
  new_boiler_quote: 'new_boiler_quote',
  new_boiler: 'new_boiler_quote',
  boiler_install: 'new_boiler_quote',
  boiler_replacement: 'new_boiler_quote',
  replacement: 'new_boiler_quote',
  install: 'new_boiler_quote',
  gas_safety_cert: 'gas_safety_cert',
  gas_safety: 'gas_safety_cert',
  gas_safety_certificate: 'gas_safety_cert',
  landlord_certificate: 'gas_safety_cert',
  cp12: 'gas_safety_cert',
  heat_pump_quote: 'heat_pump_quote',
  heat_pump: 'heat_pump_quote',
  heatpump: 'heat_pump_quote',
  radiators_powerflush: 'radiators_powerflush',
  radiator: 'radiators_powerflush',
  radiators: 'radiators_powerflush',
  powerflush: 'radiators_powerflush',
  power_flush: 'radiators_powerflush',
  power_flushing: 'radiators_powerflush',
  smart_thermostat: 'smart_thermostat',
  thermostat: 'smart_thermostat',
  nest: 'smart_thermostat',
  other: 'other',
  heating: 'other',
  survey: 'other',
  quote: 'other',
}

const LEGACY_CATEGORIES = new Set(['furniture', 'garden', 'rubble', 'junk', 'appliances', 'house'])

const HEATING_HINT =
  /\b(boiler|heating|radiator|gas|heat[\s-]?pump|thermostat|service|breakdown|survey|certificate|power[\s-]?flush|no hot water|no heating)\b/i

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : ''
}

function keyOf(v: string): string {
  return v.toLowerCase().trim().replace(/[\s-]+/g, '_')
}

export function parseJobType(raw: string): JobType | null {
  const key = keyOf(raw)
  if (!key) return null
  if ((JOB_TYPES as string[]).includes(key)) return key as JobType
  if (JOB_ALIASES[key]) return JOB_ALIASES[key]
  if (key.endsWith('s') && JOB_ALIASES[key.slice(0, -1)]) return JOB_ALIASES[key.slice(0, -1)]
  return null
}

export function inferJobTypeFromText(text: string): JobType | null {
  const s = text.toLowerCase()
  if (!s.trim()) return null
  if (/\b(gas safety|cp12|landlord (gas )?cert)/.test(s)) return 'gas_safety_cert'
  if (/\bheat[\s-]?pump/.test(s)) return 'heat_pump_quote'
  if (/\b(power[\s-]?flush|radiator)/.test(s)) return 'radiators_powerflush'
  if (/\b(smart thermostat|nest|hive thermostat|thermostat)/.test(s)) return 'smart_thermostat'
  if (/\b(new boiler|boiler (install|replacement|replace)|replace (the |my )?boiler)/.test(s)) return 'new_boiler_quote'
  if (/\b(boiler service|annual service|service (the |my )?boiler)/.test(s)) return 'boiler_service'
  if (/\b(breakdown|no heating|not heating|no hot water|boiler (broken|not working|not firing)|repair)/.test(s)) {
    return 'boiler_breakdown'
  }
  if (/\bboiler\b/.test(s) && /\bservice\b/.test(s)) return 'boiler_service'
  if (/\b(heating|boiler)\b/.test(s)) return 'other'
  return null
}

/**
 * Ellie currently works around the old schema by stuffing the job at the start
 * of the address. Recover that prefix when it looks like a heating note.
 */
export function recoverNotesFromAddress(address: string, notes: string): { address: string; notes: string } {
  if (notes.trim() || !address.trim()) return { address, notes }
  const match = address.match(/^(.{8,160}?)(?:\s*[.|]\s+|\s+[-–]\s+|,\s+)(\d+[A-Za-z]?\s+.+)$/)
  if (!match) return { address, notes }
  const prefix = match[1].trim()
  const rest = match[2].trim()
  if (!HEATING_HINT.test(prefix) || rest.length < 6) return { address, notes }
  return { address: rest, notes: prefix }
}

function optionalField(args: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const value = str(args[key])
    if (value) return value
  }
  return ''
}

export function buildJobDetails(args: Record<string, unknown>): ServiceDetails | string {
  const notes = optionalField(args, 'notes', 'description', 'job', 'details')
  const explicit = parseJobType(optionalField(args, 'jobType', 'job_type', 'service'))
  const inferred = inferJobTypeFromText(`${explicit ?? ''} ${notes} ${optionalField(args, 'category')}`)
  const legacyCategory = keyOf(str(args.category))
  const hasLegacy = LEGACY_CATEGORIES.has(legacyCategory) || Boolean(str(args.loadSize))

  const jobType = explicit ?? inferred ?? (notes || hasLegacy ? 'other' : null)
  if (!jobType) return `Missing jobType. ${JOB_ASK}`

  const details: ServiceDetails = { jobType }
  if (notes) details.notes = notes
  const propertyType = optionalField(args, 'propertyType', 'property_type', 'property')
  const boilerType = optionalField(args, 'boilerType', 'boiler_type')
  const boilerAge = optionalField(args, 'boilerAge', 'boiler_age')
  const fuel = optionalField(args, 'fuel', 'fuelType', 'fuel_type')
  const urgency = optionalField(args, 'urgency', 'priority')
  if (propertyType) details.propertyType = propertyType
  if (boilerType) details.boilerType = boilerType
  if (boilerAge) details.boilerAge = boilerAge
  if (fuel) details.fuel = fuel
  if (urgency) details.urgency = urgency

  // Keep the old fields on the stored row so a mixed-schema booking is auditable,
  // but never use them for the customer-facing job line.
  if (LEGACY_CATEGORIES.has(legacyCategory)) {
    details.category = legacyCategory as ServiceDetails['category']
  }
  const loadSize = keyOf(str(args.loadSize))
  if (loadSize === 'small' || loadSize === 'half' || loadSize === 'full') details.loadSize = loadSize

  return details
}

function tidy(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

/** Clean job line for SMS, email, admin and Ellie. Never includes a price. */
export function jobSummary(details: ServiceDetails | null | undefined): string {
  if (!details) return 'Heating visit'
  const type = details.jobType && JOB_TYPE_LABELS[details.jobType]
    ? details.jobType
    : inferJobTypeFromText(details.notes ?? '') ?? 'other'
  const label = JOB_TYPE_LABELS[type]
  const bits = [
    details.boilerType,
    details.boilerAge ? `${details.boilerAge}`.replace(/^(about\s+)?/i, '') : '',
    details.fuel,
    details.propertyType,
  ]
    .map((part) => tidy(part ?? ''))
    .filter(Boolean)
  const extra = bits.length ? ` (${bits.join(', ')})` : ''
  const notes = tidy(details.notes ?? '')
  const urgent = /^(urgent|emergency|asap|priority)$/i.test(tidy(details.urgency ?? ''))
  const head = `${label}${extra}${urgent ? ', urgent' : ''}`
  if (!notes) return head
  if (notes.toLowerCase() === label.toLowerCase()) return head
  return `${head}. ${notes}`
}

export function isUrgent(details: ServiceDetails | null | undefined): boolean {
  return /^(urgent|emergency|asap|priority|true|yes|1)$/i.test(tidy(details?.urgency ?? ''))
}
