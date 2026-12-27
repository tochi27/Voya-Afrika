import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { CollectionConfig } from 'payload'

import { customerTeamOrOwnCustomer, isAdmin, isOperations } from '@/access'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * PRIVATE files attached to bookings (vouchers, e-tickets, receipts, visa letters).
 * Unlike Media, files here are only served to staff and the customer who owns the booking:
 * Payload checks `read` access before serving `/api/booking-documents/file/...`.
 */
export const BookingDocuments: CollectionConfig = {
  slug: 'booking-documents',
  labels: { singular: 'Booking document', plural: 'Booking documents' },
  admin: {
    description:
      'Private files (tickets, vouchers, visas) customers can download from their account.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'booking', 'customer', 'createdAt'],
    group: 'Customers',
  },
  access: {
    read: customerTeamOrOwnCustomer('customer'),
    create: isOperations,
    update: isOperations,
    delete: isAdmin,
  },
  upload: {
    // Stored outside the public media folder.
    staticDir: path.resolve(dirname, '../../private/booking-documents'),
    mimeTypes: ['application/pdf', 'image/*'],
  },
  hooks: {
    beforeChange: [
      // Always derive the owner from the booking, so access can't be mis-assigned by hand.
      async ({ data, req }) => {
        const bookingId = typeof data.booking === 'object' ? data.booking?.id : data.booking
        if (bookingId) {
          const booking = await req.payload.findByID({
            collection: 'bookings',
            id: bookingId,
            depth: 0,
            req,
            overrideAccess: true,
          })
          data.customer = booking.customer
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true, admin: { description: 'e.g. "Hotel voucher"' } },
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'voucher',
      options: [
        { label: 'Voucher', value: 'voucher' },
        { label: 'E-ticket', value: 'ticket' },
        { label: 'Receipt / invoice', value: 'receipt' },
        { label: 'Itinerary', value: 'itinerary' },
        { label: 'Visa letter', value: 'visa' },
        { label: 'Other', value: 'other' },
      ],
    },
    { name: 'booking', type: 'relationship', relationTo: 'bookings', required: true },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'customers',
      admin: { readOnly: true, description: 'Set automatically from the booking.' },
    },
  ],
}
