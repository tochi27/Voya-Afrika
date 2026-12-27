import type { Metadata } from 'next'

import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { PageHero } from '@/components/layout/PageHero'
import { Reveal } from '@/components/motion'

// Airport transfers are a planned service: airports, vehicles, suppliers and prices are not
// confirmed yet (brief §3), so this page collects interest only. It is not in the menus.
export const metadata: Metadata = {
  title: 'Airport Transfers',
  description: 'Airport transfers are coming to VoyaAfrika. Register your interest.',
  robots: { index: false },
}

export default function AirportTransfersPage() {
  return (
    <>
      <PageHero
        eyebrow="Coming later"
        title="Airport transfers"
        intro="We plan to add airport pickups and drop-offs. Tell us where you'll need a ride and we'll use it to decide which airports to cover first. We'll get in touch if we can help with your trip."
      />

      <section className="container-site grid gap-12 py-16 lg:grid-cols-[1fr_1.6fr]">
        <Reveal className="space-y-4 text-sm leading-relaxed text-charcoal-soft">
          <h2 className="text-2xl text-charcoal">What this form is</h2>
          <p>
            This is not a booking. We don&apos;t offer airport transfers yet, so we can&apos;t
            confirm a ride or a price.
          </p>
          <p>
            Sending this form tells us there is demand at your airport. If we can help with your
            trip, someone from our team will contact you.
          </p>
        </Reveal>

        <Reveal className="rounded-card border border-line bg-white p-6 shadow-xl shadow-green-900/5 sm:p-8">
          <h2 className="text-2xl">Register your interest</h2>
          <p className="mt-1 mb-6 text-sm text-charcoal-soft">Fields marked * are required.</p>
          <EnquiryForm
            type="transfer"
            extraFields={[
              {
                name: 'pickup',
                label: 'Airport',
                required: true,
                half: true,
                placeholder: 'e.g. Murtala Muhammed Airport (LOS)',
              },
              {
                name: 'dropoff',
                label: 'Going to',
                half: true,
                placeholder: 'City or area',
              },
              { name: 'datetime', label: 'Approximate date', type: 'date', half: true },
              {
                name: 'passengers',
                label: 'Passengers',
                type: 'number',
                min: 1,
                half: true,
              },
            ]}
            messageLabel="Anything else"
            messagePlaceholder="Optional"
            submitLabel="Register interest"
          />
        </Reveal>
      </section>
    </>
  )
}
