import 'server-only'

import type { Booking, Customer } from '@/payload-types'
import { getPayloadClient } from './payload'

export const bookingStatusLabel: Record<Booking['status'], string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  completed: 'Completed',
  'cancellation-requested': 'Cancellation requested',
  cancelled: 'Cancelled',
}

export const paymentStatusLabel: Record<Booking['paymentStatus'], string> = {
  unpaid: 'Awaiting payment',
  deposit: 'Deposit paid',
  paid: 'Paid in full',
  failed: 'Payment failed',
  'refund-pending': 'Refund pending',
  refunded: 'Refunded',
}

export const itemTypeLabel: Record<Booking['itemType'], string> = {
  tour: 'Tour',
  vacation: 'Vacation package',
  transfer: 'Airport transfer',
  visa: 'Visa service',
  flight: 'Flight',
  hotel: 'Hotel',
}

const startOfToday = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

/** A trip is upcoming until its return (or travel) date has passed, unless it was cancelled/completed. */
export function isUpcoming(b: Pick<Booking, 'status' | 'travelDate' | 'returnDate'>) {
  if (b.status === 'cancelled' || b.status === 'completed') return false
  const end = b.returnDate ?? b.travelDate
  return !end || new Date(end) >= startOfToday()
}

const asUser = (customer: Customer) => ({ ...customer, collection: 'customers' as const })

/** The customer's bookings, read with their own permissions (never another customer's). */
export async function getCustomerBookings(customer: Customer) {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'bookings',
    where: { customer: { equals: customer.id } },
    sort: 'travelDate',
    limit: 200,
    depth: 0,
    overrideAccess: false,
    user: asUser(customer),
  })
  const upcoming = docs.filter(isUpcoming)
  const past = docs.filter((b) => !isUpcoming(b)).reverse()
  return { upcoming, past, all: docs }
}

export async function getCustomerBooking(customer: Customer, reference: string) {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'bookings',
    where: {
      and: [
        { reference: { equals: reference.toUpperCase() } },
        { customer: { equals: customer.id } },
      ],
    },
    limit: 1,
    depth: 1,
    overrideAccess: false,
    user: asUser(customer),
  })
  return docs[0] ?? null
}

export async function getCustomerWishlist(customer: Customer) {
  const payload = await getPayloadClient()
  const fresh = await payload.findByID({
    collection: 'customers',
    id: customer.id,
    depth: 2,
    overrideAccess: false,
    user: asUser(customer),
  })
  // Items that were unpublished or deleted come back as bare ids: skip them.
  return (fresh.wishlist ?? []).filter((w) => typeof w.value === 'object').reverse()
}
