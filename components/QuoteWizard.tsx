'use client'

import { useState } from 'react'
import type { ServiceDetails, TimeSlot } from '@/types'
import { BRAND_NAME } from '@/lib/brand'
import ServiceStep from './steps/ServiceStep'
import PriceStep from './steps/PriceStep'
import BookingStep from './steps/BookingStep'
import ContactStep from './steps/ContactStep'
import ConfirmStep from './steps/ConfirmStep'

const STEPS = ['Job', 'Visit', 'Date & Time', 'Your Details', 'Confirm']

export default function QuoteWizard() {
  const [step, setStep] = useState(0)

  const [serviceDetails, setServiceDetails] = useState<ServiceDetails | null>(null)
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState<TimeSlot | null>(null)
  const [address, setAddress] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')

  function next() { setStep(s => Math.min(s + 1, STEPS.length - 1)) }
  function back() { setStep(s => Math.max(s - 1, 0)) }

  return (
    <div className="min-h-screen py-8 sm:py-12 px-4 sc-fab-pad" style={{ background: 'var(--cream)' }}>
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <a href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--amber)' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3c2 3 2 5 0 8 3-1 6 1 6 5a6 6 0 11-12 0c0-4 3-6 6-5-2-3-2-5 0-8z" />
              </svg>
            </div>
            <span className="font-display font-bold text-lg" style={{ color: 'var(--green)' }}>{BRAND_NAME}</span>
          </a>
          <h1 className="font-display text-2xl sm:text-3xl font-bold" style={{ color: 'var(--green)', letterSpacing: '-0.02em' }}>Book a free visit</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Takes about a minute. We quote after the engineer has seen the job.</p>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            {STEPS.map((label, i) => (
              <div key={label} className="flex flex-col items-center gap-1 flex-1">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-200"
                  style={{
                    background: i < step ? 'var(--green)' : i === step ? 'var(--amber)' : 'var(--cream-dark)',
                    color: i <= step ? '#fff' : 'var(--text-muted)',
                  }}
                >
                  {i < step ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                  ) : i + 1}
                </div>
                <span className="text-xs hidden sm:block" style={{ color: i === step ? 'var(--green)' : 'var(--text-muted)', fontWeight: i === step ? 600 : 400 }}>
                  {label}
                </span>
              </div>
            ))}
          </div>
          <div className="h-1.5 rounded-full" style={{ background: 'var(--cream-dark)' }}>
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ background: 'var(--green)', width: `${(step / (STEPS.length - 1)) * 100}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl p-4 sm:p-6 md:p-8" style={{ background: '#fff', boxShadow: '0 4px 24px rgba(28,43,58,0.08), 0 1px 4px rgba(28,43,58,0.04)', border: '1px solid var(--cream-dark)' }}>
          {step === 0 && (
            <ServiceStep
              details={serviceDetails}
              onChange={setServiceDetails}
              onNext={next}
            />
          )}
          {step === 1 && serviceDetails && (
            <PriceStep
              details={serviceDetails}
              onBack={back}
              onNext={next}
            />
          )}
          {step === 2 && (
            <BookingStep
              date={date}
              timeSlot={timeSlot}
              address={address}
              onDateChange={setDate}
              onTimeChange={setTimeSlot}
              onAddressChange={setAddress}
              onBack={back}
              onNext={next}
            />
          )}
          {step === 3 && (
            <ContactStep
              name={name}
              email={email}
              phone={phone}
              onNameChange={setName}
              onEmailChange={setEmail}
              onPhoneChange={setPhone}
              onBack={back}
              onNext={next}
            />
          )}
          {step === 4 && serviceDetails && date && timeSlot && (
            <ConfirmStep
              name={name}
              email={email}
              phone={phone}
              address={address}
              date={date}
              timeSlot={timeSlot}
              serviceDetails={serviceDetails}
              onBack={back}
            />
          )}
        </div>
      </div>
    </div>
  )
}
