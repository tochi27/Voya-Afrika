import type { Metadata } from 'next'

import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { PageHero } from '@/components/layout/PageHero'
import { Reveal } from '@/components/motion'

// Visa assistance is a planned service. Countries, checklists, fees and partner arrangements must
// be confirmed before it is advertised (brief §3 and §9), so this page only collects interest.
// It is not in the menus and is not indexed.
export const metadata: Metadata = {
  title: 'Visa Services',
  description: 'Visa assistance is a planned VoyaAfrika service. Register your interest.',
  robots: { index: false },
}

export default function VisaServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Coming later"
        title="Visa assistance"
        intro="We plan to offer visa guidance and application support. Tell us where you're travelling and we'll use it to decide which countries to cover first."
      />

      <section className="container-site grid gap-12 py-16 lg:grid-cols-[1fr_1.6fr]">
        <Reveal className="space-y-4 text-sm leading-relaxed text-charcoal-soft">
          <h2 className="text-2xl text-charcoal">What this form is</h2>
          <p>
            This is not an application and not a paid service. We don&apos;t offer visa assistance
            yet, so we can&apos;t take on your application or quote a fee.
          </p>
          <p>
            Sending this form tells us which countries travellers need help with. If we can help
            with your trip, someone from our team will contact you.
          </p>
          <p className="rounded-xl border border-line bg-sand p-4 text-xs">
            VoyaAfrika does not issue visas and cannot guarantee that a visa will be granted. Visa
            decisions are made only by the relevant embassy, consulate or immigration authority.
          </p>
        </Reveal>

        <Reveal className="rounded-card border border-line bg-white p-6 shadow-xl shadow-green-900/5 sm:p-8">
          <h2 className="text-2xl">Register your interest</h2>
          <p className="mt-1 mb-6 text-sm text-charcoal-soft">Fields marked * are required.</p>
          <EnquiryForm
            type="visa"
            extraFields={[
              {
                name: 'destination',
                label: 'Country you are visiting',
                required: true,
                half: true,
              },
              { name: 'nationality', label: 'Your nationality', half: true },
              { name: 'travelDate', label: 'Approximate travel date', type: 'date', half: true },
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
