import type { Metadata } from 'next'
import Link from 'next/link'

import { BookingRow } from '@/components/account/BookingBits'
import { requireCustomer } from '@/lib/auth'
import { getCustomerBookings } from '@/lib/bookings'

export const metadata: Metadata = { title: 'My bookings' }

export default async function BookingsPage() {
  const customer = await requireCustomer('/account/bookings')
  const { upcoming, past } = await getCustomerBookings(customer)

  return (
    <div className="grid gap-10">
      <section>
        <h2 className="text-xl">Upcoming</h2>
        {upcoming.length ? (
          <ul className="mt-4 grid gap-3">
            {upcoming.map((b) => (
              <li key={b.id}>
                <BookingRow booking={b} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-charcoal-soft">
            No upcoming trips.{' '}
            <Link href="/tours" className="font-semibold text-green-600 hover:text-green-700">
              Find your next adventure
            </Link>
          </p>
        )}
      </section>

      <section id="past" className="scroll-mt-24">
        <h2 className="text-xl">Past and cancelled</h2>
        {past.length ? (
          <ul className="mt-4 grid gap-3">
            {past.map((b) => (
              <li key={b.id}>
                <BookingRow booking={b} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-charcoal-soft">Your travel history will appear here.</p>
        )}
      </section>
    </div>
  )
}
