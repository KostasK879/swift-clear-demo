import type { ReactNode } from 'react'
import Link from 'next/link'
import { BRAND_EMAIL, BRAND_NAME, GAS_EMERGENCY_LINE, GAS_EMERGENCY_NUMBER } from '@/lib/brand'
import { ELLIE_CALL_LABEL, phoneDisplay, phoneTelHref } from '@/lib/site-phone'

function PhoneIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.82a19.79 19.79 0 01-3.07-8.67A2 2 0 012 1h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
    </svg>
  )
}

function FlameIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3c2 3 2 5 0 8 3-1 6 1 6 5a6 6 0 11-12 0c0-4 3-6 6-5-2-3-2-5 0-8z" />
    </svg>
  )
}

function PhoneLink({ className, children }: { className?: string; children?: ReactNode }) {
  const href = phoneTelHref()
  const content = children ?? phoneDisplay()
  return <a href={href} className={className}>{content}</a>
}

export default function HomePage() {
  return (
    <div className="min-h-screen sc-fab-pad" style={{ background: 'var(--cream)', fontFamily: 'var(--font-dm-sans)' }}>
      <Nav />
      <Hero />
      <Services />
      <HowItWorks />
      <WhyUs />
      <Testimonials />
      <CtaBanner />
      <Footer />
    </div>
  )
}

function Nav() {
  return (
    <header style={{ background: 'var(--green)' }} className="sticky top-0 z-50 shadow-lg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--amber)' }}>
            <FlameIcon size={16} />
          </div>
          <span className="font-display font-bold text-lg sm:text-xl text-white tracking-tight">{BRAND_NAME}</span>
        </Link>
        <nav className="hidden md:flex items-center gap-8">
          <a href="#services" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Services</a>
          <a href="#how-it-works" className="text-sm font-medium text-white/70 hover:text-white transition-colors">How It Works</a>
          <PhoneLink className="inline-flex items-center gap-2 text-sm font-semibold text-white whitespace-nowrap hover:text-white/80 transition-colors">
            <PhoneIcon size={14} />
            <span>{phoneDisplay()}</span>
          </PhoneLink>
          <Link href="/quote" className="btn-amber text-sm px-5 py-2.5" style={{ padding: '10px 20px', fontSize: '0.875rem' }}>Book a visit</Link>
        </nav>
        <Link href="/quote" className="md:hidden btn-amber shrink-0" style={{ padding: '8px 16px', fontSize: '0.875rem' }}>Book</Link>
      </div>
      <PhoneLink className="md:hidden flex items-center justify-center gap-2 px-4 py-2.5 text-center text-white border-t border-white/15 min-h-[44px]">
        <PhoneIcon size={16} />
        <span className="leading-tight">
          <span className="block text-[13px] font-semibold">{ELLIE_CALL_LABEL}</span>
          <span className="block text-sm font-bold tracking-wide">{phoneDisplay()}</span>
        </span>
      </PhoneLink>
    </header>
  )
}

function Hero() {
  return (
    <section className="grain-overlay relative overflow-hidden" style={{ background: 'var(--green)', minHeight: '560px' }}>
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <div className="absolute" style={{ width: '600px', height: '600px', top: '-150px', right: '-100px', background: 'radial-gradient(circle, rgba(61,90,115,0.5) 0%, transparent 70%)', borderRadius: '50%' }} />
        <div className="absolute" style={{ width: '400px', height: '400px', bottom: '-100px', left: '10%', background: 'radial-gradient(circle, rgba(196,92,38,0.16) 0%, transparent 70%)', borderRadius: '50%' }} />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-20 md:py-32 flex flex-col md:flex-row items-center gap-8 md:gap-12" style={{ zIndex: 2 }}>
        <div className="flex-1 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-6 animate-fade-up" style={{ background: 'rgba(196,92,38,0.2)', color: '#f0c2a4', border: '1px solid rgba(196,92,38,0.35)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block animate-pulse" />
            Gas Safe engineers · free survey visits
          </div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-6xl font-bold text-white leading-tight tracking-tight mb-5 animate-fade-up delay-100" style={{ letterSpacing: '-0.03em', lineHeight: '1.1' }}>
            Boilers, heating<br />
            <span style={{ color: 'var(--amber)' }}>and gas work</span><br />
            done properly
          </h1>
          <p className="text-base sm:text-lg text-white/70 mb-8 max-w-lg mx-auto md:mx-0 animate-fade-up delay-200" style={{ lineHeight: '1.7' }}>
            Installs, breakdowns, servicing, landlord certificates, heat pumps and radiators. Call Ellie to book a free visit.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center md:justify-start w-full sm:w-auto animate-fade-up delay-300">
            <Link href="/quote" className="btn-amber w-full sm:w-auto order-2 sm:order-1">
              Book a free visit →
            </Link>
            <PhoneLink className="btn-outline w-full sm:w-auto h-auto order-1 sm:order-2">
              <PhoneIcon size={18} />
              <span className="flex flex-col items-center sm:items-start leading-tight text-center sm:text-left min-w-0">
                <span className="text-base font-bold tracking-wide whitespace-nowrap">{phoneDisplay()}</span>
                <span className="text-[13px] sm:text-sm font-medium mt-0.5">{ELLIE_CALL_LABEL}</span>
              </span>
            </PhoneLink>
          </div>
          <div className="flex flex-wrap gap-6 mt-10 justify-center md:justify-start animate-fade-up delay-400">
            {['Gas Safe registered', 'Fully insured', 'Free surveys', 'UK coverage'].map(badge => (
              <div key={badge} className="flex items-center gap-1.5 text-white/60 text-sm">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                {badge}
              </div>
            ))}
          </div>
        </div>

        <div className="flex-shrink-0 w-full md:w-72 animate-fade-up delay-300">
          <div className="rounded-2xl p-6 grid grid-cols-2 gap-4" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)' }}>
            {[
              { val: 'Gas Safe', label: 'Registered engineers' },
              { val: '4.9★', label: 'Google rating' },
              { val: 'Free', label: 'Survey visits' },
              { val: '24/7', label: 'Ellie answers' },
            ].map(s => (
              <div key={s.label} className="text-center p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)' }}>
                <div className="font-display text-2xl font-bold" style={{ color: 'var(--amber)' }}>{s.val}</div>
                <div className="text-xs text-white/60 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

const SERVICES = [
  { title: 'Boiler installs', desc: 'New boilers and replacements, surveyed first so the quote matches the property.' },
  { title: 'Repairs and breakdowns', desc: 'No heating or hot water? We book an engineer visit and get the system checked.' },
  { title: 'Boiler servicing', desc: 'Annual servicing to keep the boiler safe, efficient and under warranty where required.' },
  { title: 'Gas safety certificates', desc: 'Landlord gas safety checks and certificates, booked around tenant access.' },
  { title: 'Heat pumps', desc: 'Air source heat pump surveys and installs for homes looking to move off a gas boiler.' },
  { title: 'Radiators and controls', desc: 'Radiator work, power flushing, and smart thermostats fitted by the same team.' },
]

function Services() {
  return (
    <section id="services" className="py-14 sm:py-20 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--amber)' }}>What we do</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold" style={{ color: 'var(--green)', letterSpacing: '-0.02em' }}>Heating work, from a first visit to a new boiler</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map(s => (
            <div key={s.title} className="group rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5" style={{ background: '#fff', border: '1px solid var(--cream-dark)', boxShadow: '0 2px 12px rgba(28,43,58,0.06), 0 1px 3px rgba(28,43,58,0.04)' }}>
              <h3 className="font-display font-bold text-lg mb-1" style={{ color: 'var(--green)' }}>{s.title}</h3>
              <p className="text-sm" style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    { num: '01', title: 'Tell us the job', desc: 'Call Ellie or use the booking form. Say whether it is a breakdown, a service, a new boiler, or another heating job.' },
    { num: '02', title: 'Pick a visit', desc: 'Choose a free arrival slot. Surveys and engineer visits are free, and we confirm the time by text.' },
    { num: '03', title: 'Engineer attends', desc: 'A Gas Safe engineer arrives, checks the system, and talks you through the next step. No price is quoted until the job has been seen.' },
  ]

  return (
    <section id="how-it-works" className="py-14 sm:py-20 px-4 sm:px-6" style={{ background: 'var(--cream-dark)' }}>
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--amber)' }}>Simple process</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold" style={{ color: 'var(--green)', letterSpacing: '-0.02em' }}>How it works</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-8 relative">
          {steps.map((step, i) => (
            <div key={step.num} className="relative">
              {i < steps.length - 1 && (
                <div className="hidden md:block absolute top-8 left-[calc(50%+40px)] right-0 h-px" style={{ background: 'var(--green)', opacity: 0.15 }} />
              )}
              <div className="rounded-2xl p-8" style={{ background: '#fff', border: '1px solid var(--cream-dark)', boxShadow: '0 2px 12px rgba(28,43,58,0.05)' }}>
                <div className="font-display text-4xl font-bold mb-4" style={{ color: 'var(--amber)', opacity: 0.5 }}>{step.num}</div>
                <h3 className="font-display font-bold text-xl mb-3" style={{ color: 'var(--green)' }}>{step.title}</h3>
                <p className="text-sm" style={{ color: 'var(--text-muted)', lineHeight: '1.7' }}>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function WhyUs() {
  const items = [
    { icon: '✓', title: 'Gas Safe engineers', desc: 'Gas work is carried out by Gas Safe registered engineers. Ask to see ID on the day.' },
    { icon: '⚡', title: 'Breakdown visits', desc: 'If the heating is off, we look for the next free slot and get an engineer booked in.' },
    { icon: '🏠', title: 'Landlords welcome', desc: 'Gas safety certificates, access notes, and a clear visit time for tenants.' },
    { icon: '📋', title: 'Free survey visits', desc: 'We see the property first. You get a quote after the visit, with no figure guessed on the phone.' },
  ]

  return (
    <section className="py-14 sm:py-20 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--amber)' }}>Why choose us</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-6" style={{ color: 'var(--green)', letterSpacing: '-0.02em' }}>A straightforward heating firm</h2>
          <p className="mb-8" style={{ color: 'var(--text-muted)', lineHeight: '1.7' }}>
            Whether the boiler has stopped or you want a replacement quote, we book a visit, turn up, and explain the work in plain English.
          </p>
          <Link href="/quote" className="btn-amber w-full sm:w-auto">Book a visit →</Link>
        </div>
        <div className="grid sm:grid-cols-2 gap-5">
          {items.map(item => (
            <div key={item.title} className="rounded-xl p-6" style={{ background: 'var(--cream-dark)', border: '1px solid rgba(28,43,58,0.1)' }}>
              <div className="text-2xl mb-3">{item.icon}</div>
              <h3 className="font-display font-bold text-base mb-2" style={{ color: 'var(--green)' }}>{item.title}</h3>
              <p className="text-sm" style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Testimonials() {
  const reviews = [
    { name: 'Sarah T.', location: 'Manchester', stars: 5, text: 'Boiler stopped on a Sunday evening. Ellie booked an engineer for Monday morning, and they had the heating back on the same visit. Clear, calm, no fuss.' },
    { name: 'Marcus B.', location: 'Leeds', stars: 5, text: 'Needed a landlord gas safety certificate between tenancies. The visit was booked quickly and the paperwork arrived the same day.' },
    { name: 'Priya K.', location: 'Bristol', stars: 5, text: 'Had a free survey for a new boiler. The engineer explained the options without pushing, and the install date was kept.' },
  ]

  return (
    <section className="py-14 sm:py-20 px-4 sm:px-6" style={{ background: 'var(--cream-dark)' }}>
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--amber)' }}>Reviews</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold" style={{ color: 'var(--green)', letterSpacing: '-0.02em' }}>What customers say</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {reviews.map(r => (
            <div key={r.name} className="rounded-2xl p-7 flex flex-col" style={{ background: '#fff', boxShadow: '0 2px 16px rgba(28,43,58,0.07)' }}>
              <div className="flex gap-1 mb-4">
                {Array.from({ length: r.stars }).map((_, i) => (
                  <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="var(--amber)" stroke="none"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                ))}
              </div>
              <p className="text-sm flex-1 mb-5" style={{ color: 'var(--text-muted)', lineHeight: '1.7' }}>&ldquo;{r.text}&rdquo;</p>
              <div>
                <div className="font-semibold text-sm" style={{ color: 'var(--green)' }}>{r.name}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{r.location}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function CtaBanner() {
  return (
    <section className="py-14 sm:py-20 px-4 sm:px-6 grain-overlay" style={{ background: 'var(--green)' }}>
      <div className="relative max-w-3xl mx-auto text-center" style={{ zIndex: 2 }}>
        <h2 className="font-display text-2xl sm:text-3xl md:text-5xl font-bold text-white mb-4" style={{ letterSpacing: '-0.03em' }}>Need an engineer?</h2>
        <p className="text-white/60 text-lg mb-8">Book a free visit online, or call Ellie and she will find a slot.</p>
        <Link href="/quote" className="btn-amber text-lg" style={{ padding: '16px 36px', fontSize: '1.05rem' }}>
          Book a free visit →
        </Link>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer style={{ background: '#101820', color: 'rgba(255,255,255,0.5)' }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: 'var(--amber)' }}>
              <FlameIcon size={13} />
            </div>
            <span className="font-display font-bold text-lg text-white">{BRAND_NAME}</span>
          </div>
          <p className="text-sm" style={{ lineHeight: '1.7' }}>Fictional demo heating firm. Gas Safe engineers for boilers, servicing, certificates and heat pumps.</p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4 text-sm">Services</h4>
          <ul className="space-y-2 text-sm">
            {['Boiler installs', 'Repairs and breakdowns', 'Servicing', 'Gas safety certificates', 'Heat pumps'].map(s => (
              <li key={s}><Link href="/quote" className="hover:text-white transition-colors">{s}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4 text-sm">Contact</h4>
          <ul className="space-y-2 text-sm">
            <li>
              <PhoneLink className="hover:text-white transition-colors">
                <span className="block">{ELLIE_CALL_LABEL}</span>
                <span className="block mt-1 text-white">{phoneDisplay()}</span>
              </PhoneLink>
            </li>
            <li><a href={`mailto:${BRAND_EMAIL}`} className="hover:text-white transition-colors">{BRAND_EMAIL}</a></li>
            <li>United Kingdom</li>
            <li className="pt-2 text-xs leading-relaxed">{GAS_EMERGENCY_LINE}</li>
            <li className="pt-2"><Link href="/admin" className="text-xs opacity-40 hover:opacity-70 transition-opacity">Admin</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-center sm:text-left" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
        <span>© 2027 {BRAND_NAME}. Fictional demo company.</span>
        <span>Gas emergency: {GAS_EMERGENCY_NUMBER}</span>
      </div>
    </footer>
  )
}
