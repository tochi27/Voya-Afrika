import { randomInt } from 'node:crypto'
import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminField, isStaff, isStaffField, staffOrOwnCustomer } from '@/access'
import { currencyField } from '@/fields/packageFields'
import { bookingEmailData, bookingRecipient } from '@/lib/email/booking-data'
import { sendEmail } from '@/lib/email/send'
import { bookingConfirmedEmail } from '@/lib/email/templates'
import type { Booking } from '@/payload-types'

// No 0/O/1/I to keep references easy to read over the phone.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const generateBookingReference = () =>
  'VA-' + Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')

export const Bookings: CollectionConfig = {
  slug: 'bookings',
  admin: {
    description:
      'Online and staff-created bookings. Set status to Confirmed to email the customer.',
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'itemTitle', 'travelDate', 'status', 'paymentStatus', 'createdAt'],
    group: 'Customers',
  },
  hooks: {
    beforeChange: [
      // Staff-created bookings: copy contact details from the linked customer when left empty.
      async ({ data, req }) => {
        if (data.customer && !data.contact?.email) {
          const id = typeof data.customer === 'object' ? data.customer.id : data.customer
          const c = await req.payload.findByID({
            collection: 'customers',
            id,
            depth: 0,
            overrideAccess: true,
            req,
          })
          data.contact = {
            name: data.contact?.name || `${c.firstName} ${c.lastName}`,
            email: c.email,
            phone: data.contact?.phone || c.phone || undefined,
          }
        }
        return data
      },
    ],
    afterChange: [
      // Tell the customer when the team confirms their booking.
      async ({ doc, previousDoc, operation, req }) => {
        const booking = doc as Booking
        if (
          operation === 'update' &&
          booking.status === 'confirmed' &&
          previousDoc?.status !== 'confirmed'
        ) {
          const to = bookingRecipient(booking).email
          void sendEmail(req.payload, to, bookingConfirmedEmail(bookingEmailData(booking)))
        }
        return doc
      },
    ],
  },
  access: {
    // Bookings are created server-side by the checkout flow (overrideAccess) or by staff.
    create: isStaff,
    read: staffOrOwnCustomer('customer'),
    update: isStaff,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'reference',
      type: 'text',
      unique: true,
      index: true,
      admin: { readOnly: true, position: 'sidebar' },
      hooks: {
        beforeValidate: [
          ({ value, operation }) =>
            operation === 'create' && !value ? generateBookingReference() : value,
        ],
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          type: 'select',
          required: true,
          admin: { components: { Cell: '/components/admin/StatusCell#StatusCell' } },
          defaultValue: 'pending',
          options: [
            { label: 'Pending', value: 'pending' },
            { label: 'Confirmed', value: 'confirmed' },
            { label: 'Completed', value: 'completed' },
            { label: 'Cancellation requested', value: 'cancellation-requested' },
            { label: 'Cancelled', value: 'cancelled' },
          ],
        },
        {
          name: 'paymentStatus',
          type: 'select',
          required: true,
          admin: { components: { Cell: '/components/admin/StatusCell#StatusCell' } },
          defaultValue: 'unpaid',
          options: [
            { label: 'Unpaid', value: 'unpaid' },
            { label: 'Deposit paid', value: 'deposit' },
            { label: 'Paid', value: 'paid' },
            { label: 'Failed', value: 'failed' },
            { label: 'Refund pending', value: 'refund-pending' },
            { label: 'Refunded', value: 'refunded' },
          ],
        },
      ],
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'customers',
      admin: {
        description:
          'Leave empty for guest bookings. Linking a customer shows the booking in their account.',
      },
    },
    {
      name: 'contact',
      type: 'group',
      admin: { description: 'Lead traveller. Emails and the Trip Tracker use this address.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text' },
            { name: 'email', type: 'email', index: true },
            { name: 'phone', type: 'text' },
          ],
        },
      ],
    },
    {
      name: 'itemType',
      type: 'select',
      required: true,
      options: [
        { label: 'Tour', value: 'tour' },
        { label: 'Vacation package', value: 'vacation' },
        { label: 'Airport transfer', value: 'transfer' },
        { label: 'Visa service', value: 'visa' },
        { label: 'Flight', value: 'flight' },
        { label: 'Hotel', value: 'hotel' },
      ],
    },
    { name: 'item', type: 'relationship', relationTo: ['tours', 'vacations'] },
    {
      name: 'itemTitle',
      type: 'text',
      required: true,
      admin: { description: 'Snapshot of what was booked' },
    },
    {
      type: 'row',
      fields: [
        { name: 'travelDate', type: 'date', admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } } },
        { name: 'returnDate', type: 'date', admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } } },
        { name: 'travellers', type: 'number', min: 1, defaultValue: 1 },
      ],
    },
    {
      name: 'travellerDetails',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'fullName', type: 'text', required: true },
            { name: 'dateOfBirth', type: 'date' },
            { name: 'passportNumber', type: 'text', access: { read: isStaffField } },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [{ name: 'amount', type: 'number', min: 0, required: true }, currencyField],
    },
    {
      name: 'customerNotes',
      label: 'Special requests',
      type: 'textarea',
      admin: { description: 'Written by the customer at checkout.' },
    },
    {
      name: 'itinerary',
      type: 'array',
      admin: { description: 'Shown to the customer in their dashboard and Trip Tracker.' },
      fields: [
        { name: 'date', type: 'date' },
        { name: 'title', type: 'text', required: true },
        { name: 'details', type: 'textarea' },
        { name: 'flightNumber', type: 'text' },
      ],
    },
    {
      // Private files live in the Booking documents collection; this lists the ones for this booking.
      name: 'documents',
      type: 'join',
      collection: 'booking-documents',
      on: 'booking',
      admin: { description: 'Vouchers, tickets and receipts the customer can download.' },
    },
    {
      name: 'payment',
      type: 'group',
      admin: { description: 'Filled in by the Flutterwave integration.' },
      access: { update: isAdminField },
      fields: [
        { name: 'provider', type: 'text', defaultValue: 'flutterwave', admin: { readOnly: true } },
        { name: 'txRef', type: 'text', index: true, admin: { readOnly: true } },
        { name: 'transactionId', type: 'text', admin: { readOnly: true } },
        {
          name: 'previousTxRefs',
          type: 'text',
          admin: { readOnly: true, description: 'Earlier payment attempts for this booking.' },
        },
        {
          type: 'row',
          fields: [
            { name: 'amountPaid', type: 'number', admin: { readOnly: true } },
            {
              name: 'paidAt',
              type: 'date',
              admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
            },
          ],
        },
      ],
    },
    { name: 'internalNotes', type: 'textarea', access: { read: isStaffField } },
  ],
}
