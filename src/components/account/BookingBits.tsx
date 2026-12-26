import Link from 'next/link'
import { ArrowRight, CalendarDays, Users } from 'lucide-react'

import { formatDate } from '@/components/home/TravelInspiration'
import { bookingStatusLabel, itemTypeLabel, paymentStatusLabel } from '@/lib/bookings'
import { formatPrice } from '@/lib/payload'
import { cn } from '@/lib/utils'
import type { Booking } from '@/payload-types'

const statusTone: Record<Booking['status'], string> = {
  pending: 'bg-gold-100 text-gold-600',
  confirmed: 'bg-green-100 text-green-700',
  completed: 'bg-sky-100 text-sky-700',
  'cancellation-requested': 'bg-orange-100 text-orange-700',
  cancelled: 'bg-sand text-charcoal-soft',
}

const paymentTone: Record<Booking['paymentStatus'], string> = {
  unpaid: 'bg-orange-50 text-orange-700',
  deposit: 'bg-gold-100 text-gold-600',
  paid: 'bg-green-50 text-green-700',
  failed: 'bg-orange-100 text-orange-700',
  'refund-pending': 'bg-sky-50 text-sky-700',
  refunded: 'bg-sand text-charcoal-soft',
}

export function StatusBadge({ status }: { status: Booking['status'] }) {
  return (
    <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold', statusTone[status])}>
      {bookingStatusLabel[status]}
    </span>
  )
}

export function PaymentBadge({ status }: { status: Booking['paymentStatus'] }) {
  return (
    <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold', paymentTone[status])}>
      {paymentStatusLabel[status]}
    </span>
  )
}

export function dateRange(b: Pick<Booking, 'travelDate' | 'returnDate'>) {
  const from = formatDate(b.travelDate)
  const to = formatDate(b.returnDate)
  if (!from) return 'Dates to be confirmed'
  return to && to !== from ? `${from} – ${to}` : from
}

export function BookingRow({ booking }: { booking: Booking }) {
  return (
    <Link
      href={`/account/bookings/${booking.reference}`}
      className="group flex flex-col gap-3 rounded-card border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-green-900/5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0">
        <p className="text-xs font-medium tracking-wide text-charcoal-soft uppercase">
          {itemTypeLabel[booking.itemType]} · {booking.reference}
        </p>
        <h3 className="mt-1 truncate text-lg transition-colors group-hover:text-green-600">
          {booking.itemTitle}
        </h3>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-charcoal-soft">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-4 text-green-600" aria-hidden />
            {dateRange(booking)}
          </span>
          {booking.travellers ? (
            <span className="flex items-center gap-1.5">
              <Users className="size-4 text-green-600" aria-hidden />
              {booking.travellers} {booking.travellers === 1 ? 'traveller' : 'travellers'}
            </span>
          ) : null}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
        <StatusBadge status={booking.status} />
        <span className="flex items-center gap-1 text-sm font-semibold text-charcoal">
          {formatPrice(booking.amount, booking.currency)}
          <ArrowRight
            className="size-4 text-green-600 transition-transform group-hover:translate-x-1"
            aria-hidden
          />
        </span>
      </div>
    </Link>
  )
}

export function ItineraryTimeline({ items }: { items: NonNullable<Booking['itinerary']> }) {
  if (!items.length) {
    return (
      <p className="text-sm text-charcoal-soft">
        Your detailed itinerary will appear here once our team has confirmed your arrangements.
      </p>
    )
  }
  return (
    <ol className="relative grid gap-6 border-l-2 border-green-100 pl-6">
      {items.map((step, i) => (
        <li key={step.id ?? i} className="relative">
          <span
            aria-hidden
            className="absolute top-1 -left-[1.95rem] size-3.5 rounded-full border-2 border-white bg-green-600 ring-2 ring-green-100"
          />
          {step.date && (
            <p className="text-xs font-semibold tracking-wide text-orange-600 uppercase">
              {formatDate(step.date)}
            </p>
          )}
          <p className="font-heading font-semibold">{step.title}</p>
          {step.flightNumber && (
            <p className="mt-0.5 text-sm text-charcoal-soft">Flight {step.flightNumber}</p>
          )}
          {step.details && (
            <p className="mt-1 text-sm whitespace-pre-line text-charcoal-soft">{step.details}</p>
          )}
        </li>
      ))}
    </ol>
  )
}
