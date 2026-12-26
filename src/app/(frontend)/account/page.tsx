import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Compass, Heart, Luggage, MapPinned } from 'lucide-react'

import { BookingRow } from '@/components/account/BookingBits'
import { FormAlert } from '@/components/account/fields'
import { Stagger, StaggerItem } from '@/components/motion'
import { requireCustomer } from '@/lib/auth'
import { getCustomerBookings } from '@/lib/bookings'

export const metadata: Metadata = { title: 'My account' }

type Props = { searchParams: Promise<{ reset?: string }> }

export default async function AccountOverview({ searchParams }: Props) {
  const { reset } = await searchParams
  const customer = await requireCustomer('/account')
  const { upcoming, past } = await getCustomerBookings(customer)
  const wishlistCount = customer.wishlist?.length ?? 0

  const stats = [
    { label: 'Upcoming trips', value: upcoming.length, icon: Luggage, href: '/account/bookings' },
    { label: 'Past trips', value: past.length, icon: MapPinned, href: '/account/bookings#past' },
    { label: 'Saved to wishlist', value: wishlistCount, icon: Heart, href: '/account/wishlist' },
  ]

  return (
    <div className="grid gap-10">
      {reset && (
        <FormAlert tone="success">Your password has been updated and you are signed in.</FormAlert>
      )}

      <Stagger as="ul" className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, href }) => (
          <StaggerItem as="li" key={label}>
            <Link
              href={href}
              className="flex items-center gap-4 rounded-card border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-green-900/5"
            >
              <span className="grid size-11 place-items-center rounded-full bg-green-50 text-green-600">
                <Icon className="size-5" aria-hidden />
              </span>
              <span>
                <span className="block font-heading text-2xl font-bold">{value}</span>
                <span className="text-sm text-charcoal-soft">{label}</span>
              </span>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>

      <section>
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-xl">Upcoming trips</h2>
          {upcoming.length > 0 && (
            <Link
              href="/account/bookings"
              className="text-sm font-semibold text-green-600 hover:text-green-700"
            >
              All bookings
            </Link>
          )}
        </div>
        {upcoming.length ? (
          <ul className="mt-4 grid gap-3">
            {upcoming.slice(0, 3).map((b) => (
              <li key={b.id}>
                <BookingRow booking={b} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4 rounded-card border border-dashed border-line bg-sand/40 px-6 py-10 text-center">
            <Compass className="mx-auto size-10 text-green-600" aria-hidden />
            <p className="mt-3 font-heading text-lg font-semibold">No trips booked yet</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-charcoal-soft">
              When you book with us, your itinerary, travel documents and payment details will
              appear here.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link href="/tours" className="btn-primary">
                Browse tours <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href="/vacations" className="btn-secondary">
                Vacation packages
              </Link>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-card bg-sky-50 p-6">
        <h2 className="text-lg">Booked before you had an account?</h2>
        <p className="mt-1 text-sm text-charcoal-soft">
          Bookings made with the same email address are linked to your account by our team. If one
          is missing, send us the booking reference and we&apos;ll add it.
        </p>
        <Link
          href="/support"
          className="mt-3 inline-block text-sm font-semibold text-green-600 hover:text-green-700"
        >
          Contact support
        </Link>
      </section>
    </div>
  )
}
