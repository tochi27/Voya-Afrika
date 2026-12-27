import { Info, Search } from 'lucide-react'

import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { PageHero } from '@/components/layout/PageHero'
import { Reveal } from '@/components/motion'
import type { ExtraField } from '@/lib/enquiry-schema'
import { getServicePartner, type SearchService } from '@/lib/referrals'

const copy: Record<
  SearchService,
  {
    title: string
    intro: string
    search: {
      name: string
      label: string
      type?: string
      required?: boolean
      placeholder?: string
    }[]
    requestTitle: string
    request: ExtraField[]
  }
> = {
  flights: {
    title: 'Flights',
    intro: 'Flights across Africa and around the world, through approved airline booking partners.',
    search: [
      { name: 'origin', label: 'From', required: true, placeholder: 'Lagos (LOS)' },
      { name: 'destination', label: 'To', required: true, placeholder: 'Nairobi (NBO)' },
      { name: 'startDate', label: 'Depart', type: 'date', required: true },
      { name: 'endDate', label: 'Return (optional)', type: 'date' },
      { name: 'travellers', label: 'Travellers', type: 'number', placeholder: '1' },
    ],
    requestTitle: 'Request flight options',
    request: [
      { name: 'from', label: 'From', required: true, half: true, placeholder: 'City or airport' },
      { name: 'to', label: 'To', required: true, half: true, placeholder: 'City or airport' },
      { name: 'depart', label: 'Departure date', type: 'date', required: true, half: true },
      { name: 'return', label: 'Return date (optional)', type: 'date', half: true },
      {
        name: 'travellers',
        label: 'Travellers',
        type: 'number',
        min: 1,
        required: true,
        half: true,
      },
      {
        name: 'cabin',
        label: 'Cabin',
        type: 'select',
        half: true,
        options: ['Economy', 'Premium economy', 'Business', 'First'],
      },
    ],
  },
  hotels: {
    title: 'Hotels',
    intro: 'Hotel stays from boutique lodges to city hotels, through approved booking partners.',
    search: [
      { name: 'destination', label: 'Destination', required: true, placeholder: 'City or area' },
      { name: 'startDate', label: 'Check-in', type: 'date', required: true },
      { name: 'endDate', label: 'Check-out', type: 'date', required: true },
      { name: 'travellers', label: 'Guests', type: 'number', placeholder: '2' },
    ],
    requestTitle: 'Request hotel options',
    request: [
      { name: 'destination', label: 'Destination', required: true, placeholder: 'City or area' },
      { name: 'checkIn', label: 'Check-in', type: 'date', required: true, half: true },
      { name: 'checkOut', label: 'Check-out', type: 'date', required: true, half: true },
      { name: 'guests', label: 'Guests', type: 'number', min: 1, required: true, half: true },
      { name: 'rooms', label: 'Rooms', type: 'number', min: 1, half: true },
    ],
  },
}

/**
 * Flights and hotels (brief §7): a search/referral workflow through an approved affiliate
 * partner, with the partner disclosed before the customer leaves. Until a partner is approved
 * and set to Active in the admin, the page offers a request form handled by the team instead.
 */
export async function ServicePage({ service }: { service: SearchService }) {
  const c = copy[service]
  const partner = await getServicePartner(service)

  return (
    <>
      <PageHero title={c.title} intro={c.intro} />

      {partner ? (
        <section className="container-site pt-12">
          <Reveal className="rounded-card border border-line bg-white p-5 shadow-xl shadow-green-900/5 sm:p-6">
            <form
              action={`/go/partner/${service}`}
              method="get"
              className="flex flex-col gap-3 lg:flex-row"
            >
              {c.search.map((f) => (
                <label
                  key={f.name}
                  className="flex min-w-0 flex-1 flex-col gap-1 rounded-xl border border-line px-4 py-2.5 focus-within:border-sky-400"
                >
                  <span className="text-xs font-semibold text-charcoal-soft">{f.label}</span>
                  <input
                    name={f.name}
                    type={f.type ?? 'text'}
                    required={f.required}
                    min={f.type === 'number' ? 1 : undefined}
                    max={f.type === 'number' ? 20 : undefined}
                    placeholder={f.placeholder}
                    className="bg-transparent text-sm outline-none"
                  />
                </label>
              ))}
              <button type="submit" className="btn-primary lg:px-8">
                <Search className="size-4" aria-hidden />
                Search with {partner.name}
              </button>
            </form>
            <p className="mt-3 flex items-start gap-2 text-xs text-charcoal-soft">
              <Info className="mt-0.5 size-3.5 shrink-0 text-sky-600" aria-hidden />
              Results, prices and booking are on {partner.name}&apos;s website. We&apos;ll show you
              who handles your booking before you leave VoyaAfrika.
            </p>
          </Reveal>
        </section>
      ) : (
        <section className="container-site pt-12">
          <Reveal className="rounded-card border border-dashed border-line bg-sand px-6 py-6">
            <p className="font-semibold">
              Partner {service === 'flights' ? 'flight' : 'hotel'} search is coming soon
            </p>
            <p className="mt-1 max-w-2xl text-sm text-charcoal-soft">
              We are setting up {service === 'flights' ? 'flight' : 'hotel'} search with approved
              booking partners. Until then, send us your request below and our team will help.
            </p>
          </Reveal>
        </section>
      )}

      <section
        id="request"
        className="container-site grid scroll-mt-24 gap-12 py-14 lg:grid-cols-[1fr_1.6fr]"
      >
        <Reveal className="space-y-4 text-sm leading-relaxed text-charcoal-soft">
          <h2 className="text-2xl text-charcoal">
            {partner ? 'Prefer help from our team?' : 'How requests work'}
          </h2>
          <p>Tell us what you need and someone from our team will get back to you.</p>
          <p className="rounded-xl border border-line bg-sand p-4 text-xs">
            This is a request, not a booking. Nothing is booked or charged by sending it. Any price
            we share is an estimate until the airline, hotel or booking partner confirms it.
          </p>
        </Reveal>
        <Reveal className="rounded-card border border-line bg-white p-6 shadow-xl shadow-green-900/5 sm:p-8">
          <h2 className="text-2xl">{c.requestTitle}</h2>
          <p className="mt-1 mb-6 text-sm text-charcoal-soft">Fields marked * are required.</p>
          <EnquiryForm
            type={service === 'flights' ? 'flight' : 'hotel'}
            extraFields={c.request}
            messageLabel="Anything else"
            messagePlaceholder="Flexible dates, budget, special requests…"
            submitLabel="Send request"
          />
        </Reveal>
      </section>
    </>
  )
}
