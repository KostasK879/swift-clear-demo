import type { ServiceDetails } from '@/types'
import { jobSummary } from './jobs'

/** Surveys and engineer visits are free. Kept so stored bookings still have a price column. */
export function calculatePrice(details?: ServiceDetails): number {
  void details
  return 0
}

export function formatPrice(pence?: number): string {
  void pence
  return 'Free visit'
}

export function serviceSummary(details: ServiceDetails): string {
  return jobSummary(details)
}
