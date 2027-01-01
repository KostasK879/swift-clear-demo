'use client'

import type { ServiceDetails } from '@/types'
import { jobSummary } from '@/lib/jobs'

interface Props {
  details: ServiceDetails
  onBack: () => void
  onNext: () => void
}

export default function PriceStep({ details, onBack, onNext }: Props) {
  const summary = jobSummary(details)

  return (
    <div>
      <h2 className="font-display text-2xl font-bold mb-1" style={{ color: 'var(--green)' }}>Your visit</h2>
      <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>Surveys and engineer visits are free. We quote after we have seen the job.</p>

      <div className="rounded-2xl p-8 text-center mb-6 relative overflow-hidden grain-overlay" style={{ background: 'var(--green)' }}>
        <p className="text-white/60 text-sm mb-2">Booked as</p>
        <div className="font-display text-3xl font-bold text-white" style={{ letterSpacing: '-0.03em' }}>
          Free visit
        </div>
        <p className="text-white/70 text-sm mt-3">{summary}</p>
      </div>

      <div className="rounded-xl p-5 mb-6" style={{ background: 'var(--cream-dark)', border: '1px solid rgba(28,43,58,0.1)' }}>
        <h3 className="font-semibold text-sm mb-3" style={{ color: 'var(--green)' }}>What happens next</h3>
        <p className="text-sm" style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
          Pick a slot, and a Gas Safe engineer will attend. If you smell gas, call the National Gas Emergency Service on 0800 111 999 before booking.
        </p>
      </div>

      <div className="flex justify-between">
        <button onClick={onBack} className="text-sm font-medium hover:opacity-70 transition-opacity" style={{ color: 'var(--text-muted)' }}>
          ← Back
        </button>
        <button className="btn-amber" onClick={onNext}>
          Book this visit →
        </button>
      </div>
    </div>
  )
}
