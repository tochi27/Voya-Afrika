import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, CalendarDays, Download, FileText, Users } from 'lucide-react'

import {
  dateRange,
  ItineraryTimeline,
  PaymentBadge,
  StatusBadge,
} from '@/components/account/BookingBits'
import { formatDate } from '@/components/home/TravelInspiration'
import { requireCustomer } from '@/lib/auth'
import { getCustomerBooking, itemTypeLabel } from '@/lib/bookings'
import { formatPrice, toRelative } from '@/lib/payload'
import type { BookingDocument } from '@/payload-types'

type Props = { params: Promise<{ reference: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { reference } = await params
  return { title: `Booking ${reference.toUpperCase()}` }
}

const docKind: Record<BookingDocument['kind'], string> = {
  voucher: 'Voucher',
  ticket: 'Ticket',
  receipt: 'Receipt',
  itinerary: 'Itinerary',
  visa: 'Visa document',
  other: 'Document',
}

const fileSize = (bytes?: number | null) =>
  !bytes
    ? ''
    : bytes > 1_000_000
      ? `${(bytes / 1_000_000).toFixed(1)} MB`
      : `${Math.ceil(bytes / 1000)} KB`

export default async function BookingDetailPage({ params }: Props) {
  const { reference } = await params
  const customer = await requireCustomer(`/account/bookings/${reference}`)
  const booking = await getCustomerBooking(customer, reference)
  if (!booking) notFound()

  const documents = (booking.documents?.docs ?? []).filter(
    (d): d is BookingDocument => typeof d === 'object',
  )
  const itemDoc = booking.item && typeof booking.item.value === 'object' ? booking.item.value : null
  const itemHref = itemDoc && booking.item ? `/${booking.item.relationTo}/${itemDoc.slug}` : null

  return (
    <div className="grid gap-8">
      <Link
        href="/account/bookings"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-charcoal-soft hover:text-green-600"
      >
        <ArrowLeft className="size-4" aria-hidden /> All bookings
      </Link>

      <header className="rounded-card border border-line bg-white p-6">
        <p className="text-xs font-medium tracking-wide text-charcoal-soft uppercase">
          {itemTypeLabel[booking.itemType]} · Booking reference{' '}
          <span className="font-semibold text-charcoal">{booking.reference}</span>
        </p>
        <h2 className="mt-2 text-2xl">
          {itemHref ? (
            <Link href={itemHref} className="hover:text-green-600">
              {booking.itemTitle}
            </Link>
          ) : (
            booking.itemTitle
          )}
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <StatusBadge status={booking.status} />
          <PaymentBadge status={booking.paymentStatus} />
        </div>
        <dl className="mt-5 grid gap-4 border-t border-line pt-5 text-sm sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <CalendarDays className="mt-0.5 size-5 text-green-600" aria-hidden />
            <div>
              <dt className="text-charcoal-soft">Travel dates</dt>
              <dd className="font-medium">{dateRange(booking)}</dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Users className="mt-0.5 size-5 text-green-600" aria-hidden />
            <div>
              <dt className="text-charcoal-soft">Travellers</dt>
              <dd className="font-medium">
                {booking.travellerDetails?.length
                  ? booking.travellerDetails.map((t) => t.fullName).join(', ')
                  : booking.travellers
                    ? `${booking.travellers} ${booking.travellers === 1 ? 'traveller' : 'travellers'}`
                    : 'To be confirmed'}
              </dd>
            </div>
          </div>
        </dl>
      </header>

      <div className="grid gap-8 xl:grid-cols-[1fr_20rem]">
        <section className="rounded-card border border-line bg-white p-6">
          <h3 className="text-lg">Itinerary</h3>
          <div className="mt-5">
            <ItineraryTimeline items={booking.itinerary ?? []} />
          </div>
        </section>

        <div className="grid content-start gap-8">
          <section className="rounded-card border border-line bg-white p-6">
            <h3 className="text-lg">Payment</h3>
            <dl className="mt-4 grid gap-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-charcoal-soft">Total</dt>
                <dd className="font-heading text-lg font-bold">
                  {formatPrice(booking.amount, booking.currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-charcoal-soft">Status</dt>
                <dd>
                  <PaymentBadge status={booking.paymentStatus} />
                </dd>
              </div>
              {booking.payment?.paidAt && (
                <div className="flex justify-between gap-4">
                  <dt className="text-charcoal-soft">Paid on</dt>
                  <dd className="font-medium">{formatDate(booking.payment.paidAt)}</dd>
                </div>
              )}
            </dl>
            {booking.paymentStatus === 'unpaid' && booking.status !== 'cancelled' && (
              <p className="mt-4 rounded-xl bg-sand/60 p-3 text-xs text-charcoal-soft">
                Our team will send you payment instructions once your booking is confirmed.
              </p>
            )}
          </section>

          <section className="rounded-card border border-line bg-white p-6">
            <h3 className="text-lg">Travel documents</h3>
            {documents.length ? (
              <ul className="mt-4 grid gap-2">
                {documents.map((d) => (
                  <li key={d.id}>
                    <a
                      href={d.url ? toRelative(d.url) : '#'}
                      target="_blank"
                      rel="noopener"
                      className="group flex items-center gap-3 rounded-xl border border-line p-3 transition-colors hover:border-green-600"
                    >
                      <FileText className="size-5 shrink-0 text-green-600" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{d.title}</span>
                        <span className="text-xs text-charcoal-soft">
                          {docKind[d.kind]}
                          {d.filesize ? ` · ${fileSize(d.filesize)}` : ''}
                        </span>
                      </span>
                      <Download
                        className="size-4 text-charcoal-soft group-hover:text-green-600"
                        aria-label="Download"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-charcoal-soft">
                Vouchers, tickets and receipts will appear here when they are ready.
              </p>
            )}
          </section>

          <section className="rounded-card bg-sky-50 p-6 text-sm">
            <h3 className="text-base">Need to change something?</h3>
            <p className="mt-1 text-charcoal-soft">
              Contact us with your booking reference. Changes and cancellations follow our{' '}
              <Link href="/legal/refund-and-cancellation" className="text-green-600 underline">
                refund and cancellation policy
              </Link>
              .
            </p>
            <Link href="/support" className="btn-secondary mt-4 w-full">
              Contact support
            </Link>
          </section>
        </div>
      </div>
    </div>
  )
}
