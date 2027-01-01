import { randomUUID } from 'crypto'
import { NextRequest, NextResponse } from 'next/server'
import { sendConfirmationEmail } from '@/lib/resend'
import type { Booking, ServiceDetails } from '@/types'
import {
  demoForced,
  demoInsertBooking,
  demoListBookings,
  isSupabaseConfigured,
} from '@/lib/demo-store'
import { buildJobDetails } from '@/lib/jobs'
import { notifyOwner, ownerBodyForBooking } from '@/lib/owner-notify'
import {
  SERVICE_ROLE_MISSING,
  adminServerClient,
  anonServerClient,
  hasServiceRoleKey,
} from '@/lib/supabase-server'

function shouldUseDemo(): boolean {
  return demoForced() || !isSupabaseConfigured()
}

function asDetails(raw: unknown): ServiceDetails {
  if (!raw || typeof raw !== 'object') return { jobType: 'other' }
  const body = raw as Record<string, unknown>
  const built = buildJobDetails({
    ...body,
    jobType: body.jobType ?? body.job_type,
    notes: body.notes ?? body.description,
  })
  if (typeof built === 'string') {
    return {
      jobType: 'other',
      notes: typeof body.notes === 'string' ? body.notes : undefined,
    }
  }
  return built
}

// Public: customers create bookings with the anon/publishable key.
// RLS allows anon INSERT on bookings but not SELECT, so we generate id/created_at
// server-side and insert without reading the row back.
async function confirmBooking(booking: Booking): Promise<boolean> {
  let emailSent = false
  try {
    emailSent = await sendConfirmationEmail(booking)
  } catch (err) {
    console.error('Confirmation email failed:', err)
  }
  try {
    await notifyOwner('booked', ownerBodyForBooking(booking))
  } catch (err) {
    console.error('Owner SMS after booking failed:', err)
  }
  return emailSent
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const service_details = asDetails(body.service_details ?? body)

  const booking: Booking = {
    id: randomUUID(),
    created_at: new Date().toISOString(),
    name: body.name,
    email: body.email,
    phone: body.phone,
    address: body.address,
    service_details,
    price: 0,
    date: body.date,
    time_slot: body.time_slot,
  }

  if (shouldUseDemo()) {
    const demoBooking = demoInsertBooking(booking)
    const emailSent = await confirmBooking(demoBooking)
    return NextResponse.json({ booking: demoBooking, demo: true, emailSent }, { status: 201 })
  }

  try {
    const supabase = anonServerClient()
    const { error } = await supabase.from('bookings').insert([booking])

    if (error) {
      const demoBooking = demoInsertBooking(booking)
      const emailSent = await confirmBooking(demoBooking)
      return NextResponse.json({ booking: demoBooking, demo: true, warning: error.message, emailSent }, { status: 201 })
    }

    const emailSent = await confirmBooking(booking)
    return NextResponse.json({ booking, emailSent }, { status: 201 })
  } catch (err) {
    const demoBooking = demoInsertBooking(booking)
    const emailSent = await confirmBooking(demoBooking)
    const message = err instanceof Error ? err.message : 'supabase unreachable'
    return NextResponse.json({ booking: demoBooking, demo: true, warning: message, emailSent }, { status: 201 })
  }
}

// Admin only (HTTP Basic Auth in middleware.ts). Reads with the service role key.
export async function GET() {
  if (shouldUseDemo()) {
    return NextResponse.json({ bookings: demoListBookings(), demo: true })
  }

  if (!hasServiceRoleKey()) {
    return NextResponse.json({ error: SERVICE_ROLE_MISSING, bookings: [] }, { status: 503 })
  }

  try {
    const supabase = adminServerClient()
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('date', { ascending: false })

    if (error) {
      return NextResponse.json({ bookings: demoListBookings(), demo: true, warning: error.message })
    }

    return NextResponse.json({ bookings: data })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'supabase unreachable'
    return NextResponse.json({ bookings: demoListBookings(), demo: true, warning: message })
  }
}
