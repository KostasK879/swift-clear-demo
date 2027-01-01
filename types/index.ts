export type TimeSlot = '8am' | '10am' | '12pm' | '2pm' | '4pm'

export const TIME_SLOTS: TimeSlot[] = ['8am', '10am', '12pm', '2pm', '4pm']

export type JobType =
  | 'boiler_breakdown'
  | 'boiler_service'
  | 'new_boiler_quote'
  | 'gas_safety_cert'
  | 'heat_pump_quote'
  | 'radiators_powerflush'
  | 'smart_thermostat'
  | 'other'

export const JOB_TYPES: JobType[] = [
  'boiler_breakdown',
  'boiler_service',
  'new_boiler_quote',
  'gas_safety_cert',
  'heat_pump_quote',
  'radiators_powerflush',
  'smart_thermostat',
  'other',
]

/** Legacy waste categories, accepted only so the old Vapi tool schema still books. */
export type ServiceCategory = 'furniture' | 'garden' | 'rubble' | 'junk' | 'appliances' | 'house'

export type HouseSize = 'room' | '1_bed' | '2_bed' | '3_bed'

export interface FurnitureItem {
  type: string
  quantity: number
}

export interface ServiceDetails {
  jobType?: JobType
  notes?: string
  propertyType?: string
  boilerType?: string
  boilerAge?: string
  fuel?: string
  urgency?: string
  // Legacy waste fields from the previous Vapi tool schema
  category?: ServiceCategory
  items?: FurnitureItem[]
  loadSize?: 'small' | 'half' | 'full'
  applianceTypes?: string[]
  houseSize?: HouseSize
}

export interface Booking {
  id: string
  name: string
  email: string
  phone: string
  address: string
  service_details: ServiceDetails
  price: number
  date: string
  time_slot: TimeSlot
  created_at: string
}

export interface BlockedSlot {
  id: string
  date: string
  time_slot: TimeSlot
}

export interface QuoteState {
  serviceDetails: ServiceDetails | null
  price: number
  date: string
  timeSlot: TimeSlot | null
  address: string
  name: string
  email: string
  phone: string
}
