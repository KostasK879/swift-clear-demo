import type { Metadata, Viewport } from 'next'
import { Fraunces, DM_Sans } from 'next/font/google'
import './globals.css'
import Widgets from '@/components/Widgets'

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Ashcombe Heating & Gas | Boiler installs, repairs and servicing',
  description: 'Gas Safe engineers for boiler installs, breakdowns, servicing, landlord gas safety certificates, heat pumps, radiators and smart thermostats. Book a free survey visit.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#1C2B3A',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable}`}>
      <body className="antialiased">
        {children}
        <Widgets />
      </body>
    </html>
  )
}
