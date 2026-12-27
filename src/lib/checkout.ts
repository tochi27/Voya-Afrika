import 'server-only'

import { randomBytes } from 'node:crypto'
import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'

import { bookingEmailData, bookingRecipient } from '@/lib/email/booking-data'
import { adminUrl, sendEmail, staffInbox } from '@/lib/email/send'
import {
  paymentReceiptEmail,
  staffBookingPaidEmail,
  staffPaymentProblemEmail,
} from '@/lib/email/templates'
import type { VerifiedTransaction } from '@/lib/flutterwave'
import { formatDay, formatMoney } from '@/lib/format'
import type { Booking, Tour, Vacation } from '@/payload-types'
import { getPayloadClient } from './payload'

export type PackageKind = 'tours' | 'vacations'
export const isPackageKind = (v: string): v is PackageKind => v === 'tours' || v === 'vacations'

export const MAX_TRAVELLERS = 20
/** Days of notice needed for on-request (no fixed departure) packages. */
export const LEAD_DAYS = 3

/** Earliest date (YYYY-MM-DD, UTC) an on-request package can start. */
export function earliestTravelDay() {
  const d = new Date()
  d.setUTCHours(0, 0, 0, 0)
  d.setUTCDate(d.getUTCDate() + LEAD_DAYS)
  return d.toISOString().slice(0, 10)
}

/** A published, approved package that can be booked and paid for online, or null. */
export async function getBookablePackage(kind: PackageKind, slug: string) {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: kind,
    where: {
      and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }],
    },
    limit: 1,
    depth: 1,
    // Published-only is enforced by the query above. Full access is needed so the partner
    // (staff-only collection) is populated for the approval check.
    overrideAccess: true,
  })
  const pkg = docs[0] as Tour | Vacation | undefined
  return pkg && canPayOnline(pkg) ? pkg : null
}

/**
 * Online payment is only offered for offerings VoyaAfrika is authorised to sell and can fulfil:
 * approved by staff, priced, real (not sample) and fulfilled by an active partner.
 * Needs the package loaded with depth >= 1 so the partner is populated.
 */
export function canPayOnline(pkg: Tour | Vacation) {
  return (
    pkg.bookingMode === 'direct' &&
    Boolean(pkg.directApproved) &&
    !pkg.sample &&
    (pkg.priceFrom ?? 0) > 0 &&
    typeof pkg.partner === 'object' &&
    pkg.partner?.status === 'active'
  )
}

export type Departure = { date: string; seatsLeft: number | null }

/** Seats taken on a departure: bookings that are paid (or part-paid) and not cancelled. */
async function seatsTaken(kind: PackageKind, id: number, date: string) {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'bookings',
    where: {
      and: [
        { 'item.relationTo': { equals: kind } },
        { 'item.value': { equals: id } },
        { travelDate: { equals: date } },
        { paymentStatus: { in: ['paid', 'deposit'] } },
        { status: { not_equals: 'cancelled' } },
      ],
    },
    limit: 500,
    depth: 0,
    pagination: false,
    select: { travellers: true },
    overrideAccess: true,
  })
  return docs.reduce((n, b) => n + (b.travellers ?? 1), 0)
}

/** Upcoming fixed departures with remaining seats (null = unlimited). Empty = on request. */
export async function getDepartures(kind: PackageKind, pkg: Tour | Vacation): Promise<Departure[]> {
  const now = Date.now()
  const upcoming = (pkg.availability ?? []).filter((a) => new Date(a.startDate).getTime() > now)
  return Promise.all(
    upcoming
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .map(async (a) => ({
        date: a.startDate,
        seatsLeft:
          a.seats == null
            ? null
            : Math.max(0, a.seats - (await seatsTaken(kind, pkg.id, a.startDate))),
      })),
  )
}

export const newTxRef = () => `VAPAY-${randomBytes(9).toString('base64url').toUpperCase()}`

export async function findBookingByTxRef(txRef: string) {
  if (!/^VAPAY-[A-Z0-9_-]{6,20}$/i.test(txRef)) return null
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'bookings',
    where: {
      or: [
        { 'payment.txRef': { equals: txRef } },
        { 'payment.previousTxRefs': { contains: txRef } },
      ],
    },
    limit: 1,
    depth: 1,
    overrideAccess: true,
  })
  return docs[0] ?? null
}

export type FinalizeResult =
  | { outcome: 'paid'; booking: Booking }
  | { outcome: 'already-paid'; booking: Booking }
  | { outcome: 'failed' | 'pending'; booking: Booking }
  | { outcome: 'mismatch'; booking: Booking; problem: string }
  | { outcome: 'unknown-booking' }

/**
 * Applies a VERIFIED Flutterwave transaction to its booking. Safe to call many times and from
 * both the redirect and the webhook at once: only the call that flips the payment status sends emails.
 */
export async function finalizePayment(tx: VerifiedTransaction): Promise<FinalizeResult> {
  const payload = await getPayloadClient()
  const booking = await findBookingByTxRef(tx.tx_ref)
  if (!booking) {
    if (tx.status === 'successful') {
      // Money was taken but no booking matches: never let that pass silently.
      const problem = `Flutterwave transaction ${tx.id} (${tx.tx_ref}, ${tx.currency} ${tx.amount}) was successful but matches no booking.`
      payload.logger.error(problem)
      void staffInbox(payload).then((to) =>
        sendEmail(
          payload,
          to,
          staffPaymentProblemEmail({
            reference: tx.tx_ref,
            problem,
            adminUrl: adminUrl('bookings', ''),
          }),
        ),
      )
    }
    return { outcome: 'unknown-booking' }
  }
  if (booking.paymentStatus === 'paid') return { outcome: 'already-paid', booking }

  if (tx.status !== 'successful') {
    if (tx.status === 'failed' && booking.paymentStatus === 'unpaid') {
      await payload.update({
        collection: 'bookings',
        id: booking.id,
        data: { paymentStatus: 'failed' },
        overrideAccess: true,
      })
    }
    return { outcome: tx.status === 'failed' ? 'failed' : 'pending', booking }
  }

  // The amount and currency must match what we asked for: the customer could have tampered with
  // the payment page, or a transaction from another booking could be replayed.
  if (tx.currency !== booking.currency || Number(tx.amount) < booking.amount) {
    const problem = `Flutterwave transaction ${tx.id} was ${tx.currency} ${tx.amount}, but booking ${booking.reference} expects ${booking.currency} ${booking.amount}.`
    payload.logger.error(problem)
    await payload.update({
      collection: 'bookings',
      id: booking.id,
      data: {
        internalNotes: [booking.internalNotes, `[Payment check] ${problem}`]
          .filter(Boolean)
          .join('\n'),
      },
      overrideAccess: true,
    })
    void staffInbox(payload).then((to) =>
      sendEmail(
        payload,
        to,
        staffPaymentProblemEmail({
          reference: booking.reference ?? '',
          problem,
          adminUrl: adminUrl('bookings', booking.id),
        }),
      ),
    )
    return { outcome: 'mismatch', booking, problem }
  }

  // Atomic claim: only one caller can move the booking to "paid".
  const db = payload.db as unknown as PostgresAdapter
  const claimed = await db.drizzle.execute(
    sql`UPDATE bookings SET payment_status = 'paid' WHERE id = ${booking.id} AND payment_status <> 'paid' RETURNING id`,
  )
  if (!claimed.rows.length) {
    const fresh = await payload.findByID({
      collection: 'bookings',
      id: booking.id,
      overrideAccess: true,
    })
    return { outcome: 'already-paid', booking: fresh }
  }

  const paidAt = new Date().toISOString()
  const updated = await payload.update({
    collection: 'bookings',
    id: booking.id,
    data: {
      paymentStatus: 'paid',
      payment: {
        provider: 'flutterwave',
        txRef: tx.tx_ref,
        transactionId: String(tx.id),
        amountPaid: Number(tx.amount),
        paidAt,
      },
    },
    depth: 1,
    overrideAccess: true,
  })

  const data = bookingEmailData(updated)
  const who = bookingRecipient(updated)
  await sendEmail(
    payload,
    who.email,
    paymentReceiptEmail({
      ...data,
      total: formatMoney(Number(tx.amount), updated.currency),
      paidAt: formatDay(paidAt),
      transactionId: String(tx.id),
    }),
  )
  await sendEmail(
    payload,
    await staffInbox(payload),
    staffBookingPaidEmail({
      ...data,
      contact: [who.name, who.email, updated.contact?.phone].filter(Boolean).join(' · '),
      adminUrl: adminUrl('bookings', updated.id),
    }),
  )
  return { outcome: 'paid', booking: updated }
}
