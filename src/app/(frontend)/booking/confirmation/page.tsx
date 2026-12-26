import type { Metadata } from 'next'
import Link from 'next/link'
import { CalendarDays, CheckCircle2, Clock, Mail, RefreshCw, Users, XCircle } from 'lucide-react'

import { retryPayment } from '@/app/(frontend)/actions/checkout'
import { Reveal } from '@/components/motion'
import { findBookingByTxRef, finalizePayment } from '@/lib/checkout'
import { FlutterwaveError, verifyByReference, verifyTransaction } from '@/lib/flutterwave'
import { formatDayRange, formatMoney } from '@/lib/format'
import type { Booking } from '@/payload-types'

export const metadata: Metadata = { title: 'Booking confirmation', robots: { index: false } }

type Props = {
  searchParams: Promise<{ tx_ref?: string; transaction_id?: string; status?: string }>
}

type View = 'paid' | 'processing' | 'cancelled' | 'failed' | 'problem' | 'not-found'

/**
 * Flutterwave sends the customer here after paying. The query string is only a hint: the
 * transaction is re-verified with Flutterwave before the booking is marked paid.
 */
async function resolve(txRef: string, transactionId?: string, status?: string) {
  const booking = await findBookingByTxRef(txRef)
  if (!booking) return { view: 'not-found' as View, booking: null }
  if (booking.paymentStatus === 'paid') return { view: 'paid' as View, booking }

  try {
    const tx = transactionId
      ? await verifyTransaction(transactionId)
      : status === 'cancelled'
        ? null
        : await verifyByReference(txRef)
    if (tx) {
      const result = await finalizePayment(tx)
      // The verified transaction must belong to THIS booking (the URL could carry someone else's id).
      if (!('booking' in result) || result.booking.id !== booking.id)
        return { view: 'processing' as View, booking }
      if (result.outcome === 'paid' || result.outcome === 'already-paid')
        return { view: 'paid' as View, booking: result.booking }
      if (result.outcome === 'failed') return { view: 'failed' as View, booking }
      if (result.outcome === 'mismatch') return { view: 'problem' as View, booking }
      return { view: 'processing' as View, booking }
    }
  } catch (err) {
    // Not found by reference = the customer never completed payment (e.g. closed the page).
    if (!(err instanceof FlutterwaveError)) throw err
    if (transactionId) return { view: 'processing' as View, booking }
  }
  return { view: (status === 'failed' ? 'failed' : 'cancelled') as View, booking }
}

function Summary({ booking }: { booking: Booking }) {
  return (
    <dl className="mt-6 grid gap-3 rounded-2xl border border-line p-5 text-sm">
      <div className="flex justify-between gap-4">
        <dt className="text-charcoal-soft">Booking reference</dt>
        <dd className="font-heading font-bold tracking-wide">{booking.reference}</dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-charcoal-soft">Trip</dt>
        <dd className="text-right font-medium">{booking.itemTitle}</dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="flex items-center gap-1.5 text-charcoal-soft">
          <CalendarDays className="size-4" aria-hidden /> Dates
        </dt>
        <dd className="text-right font-medium">
          {formatDayRange(booking.travelDate, booking.returnDate)}
        </dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="flex items-center gap-1.5 text-charcoal-soft">
          <Users className="size-4" aria-hidden /> Travellers
        </dt>
        <dd className="font-medium">{booking.travellers}</dd>
      </div>
      <div className="flex justify-between gap-4 border-t border-line pt-3">
        <dt className="text-charcoal-soft">Total</dt>
        <dd className="font-heading text-lg font-bold">
          {formatMoney(booking.amount, booking.currency)}
        </dd>
      </div>
    </dl>
  )
}

function RetryButton({
  booking,
  label = 'Try payment again',
}: {
  booking: Booking
  label?: string
}) {
  return (
    <form action={retryPayment}>
      <input type="hidden" name="txRef" value={booking.payment?.txRef ?? ''} />
      <button type="submit" className="btn-primary w-full">
        <RefreshCw className="size-4" aria-hidden /> {label}
      </button>
    </form>
  )
}

export default async function ConfirmationPage({ searchParams }: Props) {
  const { tx_ref, transaction_id, status } = await searchParams
  const { view, booking } = tx_ref
    ? await resolve(tx_ref, transaction_id, status)
    : { view: 'not-found' as View, booking: null }

  const content = {
    paid: {
      icon: <CheckCircle2 className="size-14 text-green-600" aria-hidden />,
      title: 'Payment successful. Thank you!',
      intro: `We've emailed your receipt to ${booking?.contact?.email ?? 'you'}. Our team is now confirming your arrangements and will email you when your booking is confirmed, usually within one working day.`,
    },
    processing: {
      icon: <Clock className="size-14 text-gold-600" aria-hidden />,
      title: 'Your payment is being processed',
      intro:
        "This can take a few minutes. You don't need to pay again: we'll email you as soon as it's confirmed.",
    },
    cancelled: {
      icon: <XCircle className="size-14 text-orange-500" aria-hidden />,
      title: 'Payment not completed',
      intro:
        'Your booking is saved but has not been paid, so your place is not yet secured. You can try again below.',
    },
    failed: {
      icon: <XCircle className="size-14 text-orange-500" aria-hidden />,
      title: "Your payment didn't go through",
      intro:
        'No money has been taken. Please try again, or use a different card or payment method.',
    },
    problem: {
      icon: <Clock className="size-14 text-gold-600" aria-hidden />,
      title: 'We need to check your payment',
      intro:
        "Something about this payment didn't match your booking, so our team is reviewing it. We'll contact you shortly; please don't pay again.",
    },
    'not-found': {
      icon: <XCircle className="size-14 text-orange-500" aria-hidden />,
      title: "We couldn't find this booking",
      intro:
        'The link may be incomplete. If you have paid, check your email for a receipt or contact our team.',
    },
  }[view]

  return (
    <section className="bg-sand py-12 sm:py-20">
      <div className="container-site">
        <Reveal className="mx-auto max-w-xl rounded-card border border-line bg-white p-6 text-center shadow-xl shadow-green-900/5 sm:p-10">
          <div className="flex justify-center">{content.icon}</div>
          <h1 className="mt-4 text-2xl sm:text-3xl">{content.title}</h1>
          <p className="mt-3 text-sm text-charcoal-soft">{content.intro}</p>

          {booking && (
            <div className="text-left">
              <Summary booking={booking} />
            </div>
          )}

          <div className="mt-6 grid gap-3">
            {booking && (view === 'cancelled' || view === 'failed') && (
              <RetryButton booking={booking} />
            )}
            {view === 'paid' && (
              <>
                {booking?.customer ? (
                  <Link
                    href={`/account/bookings/${booking.reference}`}
                    className="btn-primary w-full"
                  >
                    View in my account
                  </Link>
                ) : (
                  <Link href="/trip-tracker" className="btn-primary w-full">
                    Track my trip
                  </Link>
                )}
                {!booking?.customer && (
                  <p className="text-xs text-charcoal-soft">
                    Keep your reference <strong>{booking?.reference}</strong>: with your email it
                    opens the Trip Tracker. Want everything in one place?{' '}
                    <Link href="/register" className="text-green-600 underline">
                      Create an account
                    </Link>{' '}
                    and our team will link this booking to it.
                  </p>
                )}
              </>
            )}
            {status === 'provider-error' && (
              <p className="text-sm text-orange-700">
                We couldn&apos;t reach our payment provider just now. Please try again in a moment.
              </p>
            )}
            {status === 'retry-limit' && (
              <p className="text-sm text-orange-700">
                Too many attempts. Please wait a while before trying again, or contact us.
              </p>
            )}
            <Link href="/support" className="btn-secondary w-full">
              <Mail className="size-4" aria-hidden /> Contact our team
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
