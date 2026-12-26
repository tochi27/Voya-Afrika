import type { Metadata } from 'next'
import { BadgeCheck, Car, Clock, Crown, Plane, Users } from 'lucide-react'

import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { PageHero } from '@/components/layout/PageHero'
import { Reveal, Stagger, StaggerItem } from '@/components/motion'

export const metadata: Metadata = {
  title: 'Airport Transfers',
  description: 'Book reliable airport pickups and drop-offs in advance with VoyaAfrika.',
}

// Vehicle categories offered on the form. TODO: confirm categories and capacities with the owner.
const vehicles = [
  { name: 'Standard sedan', seats: 'Up to 3 passengers', icon: Car },
  { name: 'SUV', seats: 'Up to 4 passengers', icon: Car },
  { name: 'Minivan', seats: 'Up to 7 passengers', icon: Users },
  { name: 'Executive', seats: 'Up to 3 passengers', icon: Crown },
]

const perks = [
  {
    icon: Plane,
    title: 'Flight monitoring',
    text: 'Share your flight number and we plan around your arrival time.',
  },
  { icon: Clock, title: 'Booked in advance', text: 'Know your ride is arranged before you land.' },
  {
    icon: BadgeCheck,
    title: 'Clear confirmation',
    text: 'Pickup details and driver contact confirmed by our team.',
  },
]

export default function AirportTransfersPage() {
  return (
    <>
      <PageHero
        eyebrow="Airport transfers"
        title="Land and go — your ride is waiting"
        intro="Request a pickup or drop-off between the airport and your hotel, home or meeting. We'll confirm availability and price."
      />

      <section className="container-site grid gap-12 py-16 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-10">
          <div>
            <Reveal as="h2" className="text-2xl">
              Vehicle categories
            </Reveal>
            <Stagger as="ul" className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {vehicles.map(({ name, seats, icon: Icon }) => (
                <StaggerItem
                  as="li"
                  key={name}
                  className="flex items-center gap-4 rounded-xl border border-line p-4 transition hover:border-green-600"
                >
                  <span className="grid size-10 place-items-center rounded-lg bg-sky-50 text-sky-600">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div className="text-sm">
                    <p className="font-semibold">{name}</p>
                    <p className="text-charcoal-soft">{seats}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          <Stagger as="ul" className="space-y-5">
            {perks.map(({ icon: Icon, title, text }) => (
              <StaggerItem as="li" key={title} className="flex gap-3">
                <Icon className="mt-0.5 size-5 shrink-0 text-green-600" aria-hidden />
                <div className="text-sm">
                  <p className="font-semibold">{title}</p>
                  <p className="text-charcoal-soft">{text}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>

        <Reveal className="rounded-card border border-line bg-white p-6 shadow-xl shadow-green-900/5 sm:p-8">
          <h2 className="text-2xl">Request a transfer</h2>
          <p className="mt-1 mb-6 text-sm text-charcoal-soft">Fields marked * are required.</p>
          <EnquiryForm
            type="transfer"
            extraFields={[
              {
                name: 'pickup',
                label: 'Pickup location',
                required: true,
                half: true,
                placeholder: 'e.g. Murtala Muhammed Airport (LOS)',
              },
              {
                name: 'dropoff',
                label: 'Drop-off location',
                required: true,
                half: true,
                placeholder: 'Hotel or address',
              },
              {
                name: 'datetime',
                label: 'Pickup date & time',
                type: 'datetime-local',
                required: true,
                half: true,
              },
              {
                name: 'passengers',
                label: 'Passengers',
                type: 'number',
                min: 1,
                required: true,
                half: true,
              },
              {
                name: 'vehicle',
                label: 'Vehicle category',
                type: 'select',
                required: true,
                half: true,
                options: vehicles.map((v) => v.name),
              },
              { name: 'flight', label: 'Flight number', half: true, placeholder: 'Optional' },
            ]}
            messageLabel="Additional notes"
            messagePlaceholder="Luggage, child seats, return trip…"
            submitLabel="Request transfer"
          />
        </Reveal>
      </section>
    </>
  )
}
