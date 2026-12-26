import { formatDayRange, formatMoney } from '@/lib/format'
import type { Booking } from '@/payload-types'
import type { BookingEmailData } from './templates'

/** Who to email about a booking: its contact details, else the linked customer. */
export function bookingRecipient(b: Booking) {
  const customer = typeof b.customer === 'object' ? b.customer : null
  return {
    email: b.contact?.email || customer?.email || null,
    firstName: (b.contact?.name || customer?.firstName || 'traveller').split(' ')[0],
    name: b.contact?.name || (customer ? `${customer.firstName} ${customer.lastName}` : ''),
  }
}

export function bookingEmailData(b: Booking): BookingEmailData {
  return {
    reference: b.reference ?? '',
    firstName: bookingRecipient(b).firstName,
    itemTitle: b.itemTitle,
    dates: formatDayRange(b.travelDate, b.returnDate),
    travellers: b.travellers,
    total: formatMoney(b.amount, b.currency),
  }
}
