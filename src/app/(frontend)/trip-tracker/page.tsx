import type { Metadata } from 'next'
import Link from 'next/link'

import { TripTrackerForm } from '@/components/account/TripTrackerForm'
import { PageHero } from '@/components/layout/PageHero'

export const metadata: Metadata = {
  title: 'Trip Tracker',
  description:
    'Check the status and itinerary of your VoyaAfrika booking with your booking reference.',
}

export default function TripTrackerPage() {
  return (
    <>
      <PageHero
        eyebrow="Trip Tracker"
        title="Where's my trip at?"
        intro="Enter your booking reference and email to see your booking status and itinerary. No account needed."
      />
      <section className="relative z-10 container-site -mt-8 max-w-4xl pb-20">
        <TripTrackerForm />
        <p className="mt-8 text-center text-sm text-charcoal-soft">
          Can&apos;t find your reference? It&apos;s in your booking confirmation email.{' '}
          <Link href="/support" className="text-green-600 underline">
            Contact support
          </Link>{' '}
          if you need help.
        </p>
      </section>
    </>
  )
}
