'use client'

import type { JobType, ServiceDetails } from '@/types'
import { JOB_TYPE_LABELS } from '@/lib/jobs'
import { JOB_TYPES } from '@/types'

interface Props {
  details: ServiceDetails | null
  onChange: (d: ServiceDetails) => void
  onNext: () => void
}

const JOB_HELP: Record<JobType, string> = {
  boiler_breakdown: 'No heating, no hot water, or a fault code',
  boiler_service: 'Annual service or a safety check',
  new_boiler_quote: 'Replacement or first-time install',
  gas_safety_cert: 'Landlord certificate for a rented property',
  heat_pump_quote: 'Survey for a heat pump install',
  radiators_powerflush: 'Cold radiators, sludge, or extra rads',
  smart_thermostat: 'Nest, Hive, or another smart control',
  other: 'Something else heating-related',
}

export default function ServiceStep({ details, onChange, onNext }: Props) {
  const jobType = details?.jobType

  function selectJob(next: JobType) {
    onChange({ ...details, jobType: next })
  }

  function setField(key: keyof ServiceDetails, value: string) {
    onChange({ ...details, jobType: details?.jobType ?? 'other', [key]: value })
  }

  const canProceed = Boolean(jobType)

  return (
    <div>
      <h2 className="font-display text-2xl font-bold mb-1" style={{ color: 'var(--green)' }}>What do you need?</h2>
      <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>Pick the job, then add any details that will help the engineer.</p>

      <div className="grid sm:grid-cols-2 gap-3 mb-6">
        {JOB_TYPES.map(id => (
          <button
            key={id}
            onClick={() => selectJob(id)}
            className="rounded-xl p-4 text-left transition-all duration-150 focus-visible:outline focus-visible:outline-2"
            style={{
              background: jobType === id ? 'var(--green)' : '#fff',
              color: jobType === id ? '#fff' : 'var(--text)',
              border: jobType === id ? '2px solid var(--green)' : '2px solid var(--cream-dark)',
              boxShadow: jobType === id ? '0 4px 16px rgba(28,43,58,0.18)' : '0 1px 4px rgba(0,0,0,0.04)',
              outlineColor: 'var(--green)',
            }}
          >
            <div className="font-semibold text-sm">{JOB_TYPE_LABELS[id]}</div>
            <div className="text-xs mt-0.5 opacity-60">{JOB_HELP[id]}</div>
          </button>
        ))}
      </div>

      {jobType && (
        <div className="rounded-xl p-5 space-y-4" style={{ background: 'var(--cream-dark)', border: '1px solid rgba(28,43,58,0.1)' }}>
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--green)' }}>Notes for the engineer</label>
            <textarea
              value={details?.notes ?? ''}
              onChange={e => setField('notes', e.target.value)}
              placeholder="e.g. Vaillant combi, no hot water since this morning"
              rows={3}
              className="w-full rounded-xl px-4 py-3 text-sm resize-none focus:outline-none"
              style={{ background: '#fff', border: '2px solid var(--cream-dark)', color: 'var(--text)' }}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Property type" value={details?.propertyType ?? ''} onChange={v => setField('propertyType', v)} placeholder="House, flat, bungalow" />
            <Field label="Boiler type" value={details?.boilerType ?? ''} onChange={v => setField('boilerType', v)} placeholder="Combi, system, regular" />
            <Field label="Boiler age" value={details?.boilerAge ?? ''} onChange={v => setField('boilerAge', v)} placeholder="About 8 years" />
            <Field label="Fuel" value={details?.fuel ?? ''} onChange={v => setField('fuel', v)} placeholder="Gas, oil, LPG" />
          </div>
          <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text)' }}>
            <input
              type="checkbox"
              checked={/urgent|emergency/i.test(details?.urgency ?? '')}
              onChange={e => setField('urgency', e.target.checked ? 'urgent' : '')}
            />
            This is urgent
          </label>
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <button className="btn-amber" onClick={onNext} disabled={!canProceed}>
          Next: visit details →
        </button>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div>
      <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--green)' }}>{label}</label>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl px-3 py-2.5 text-sm focus:outline-none"
        style={{ background: '#fff', border: '2px solid var(--cream-dark)', color: 'var(--text)' }}
      />
    </div>
  )
}
