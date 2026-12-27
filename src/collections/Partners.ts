import type { CollectionConfig } from 'payload'

import { isAdmin, isOperations, isOperationsField, isStaff } from '@/access'
import { slugField } from '@/fields/slug'
import { SUPPLIER_ADAPTERS } from '@/lib/suppliers/registry'

export const PARTNER_SERVICES = [
  { label: 'Flights', value: 'flights' },
  { label: 'Hotels', value: 'hotels' },
  { label: 'Tours & activities', value: 'tours' },
  { label: 'Vacation packages', value: 'vacations' },
  { label: 'Airport transfers', value: 'transfers' },
  { label: 'Visa services', value: 'visa' },
] as const

/**
 * Suppliers and affiliate partners: tour operators, Travelpayouts, Viator, Booking.com and so on.
 * Tours and vacation packages point at the partner that fulfils them, and the website uses the
 * partner's name and terms when it tells customers who handles their booking.
 */
export const Partners: CollectionConfig = {
  slug: 'partners',
  admin: {
    description:
      'Suppliers and affiliate partners. Tours and packages name the partner that fulfils them; customers see the partner name and booking terms.',
    useAsTitle: 'name',
    defaultColumns: ['name', 'services', 'status', 'integration'],
    group: 'Travel',
  },
  access: {
    // Read on the website through the server only; never listed publicly.
    read: isStaff,
    create: isOperations,
    update: isOperations,
    delete: isAdmin,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          admin: { description: 'Shown to customers, e.g. "Booking.com".' },
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'onboarding',
          admin: {
            description: 'Only active partners can receive referrals or direct bookings.',
            components: { Cell: '/components/admin/StatusCell#StatusCell' },
          },
          options: [
            { label: 'Onboarding', value: 'onboarding' },
            { label: 'Active', value: 'active' },
            { label: 'Paused', value: 'paused' },
            { label: 'Ended', value: 'ended' },
          ],
        },
      ],
    },
    slugField('name'),
    {
      name: 'services',
      type: 'select',
      hasMany: true,
      required: true,
      options: [...PARTNER_SERVICES],
    },
    { name: 'website', type: 'text', admin: { placeholder: 'https://…' } },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Customer terms',
          description:
            'Agreed with the partner and shown to customers on every offering this partner fulfils. Leave a field empty to hide it.',
          fields: [
            {
              name: 'terms',
              type: 'group',
              label: false,
              fields: [
                {
                  name: 'deposit',
                  label: 'Deposit',
                  type: 'textarea',
                  admin: { rows: 2, placeholder: 'e.g. 30% deposit to secure your place' },
                },
                {
                  name: 'payment',
                  label: 'Balance and payment',
                  type: 'textarea',
                  admin: { rows: 2, placeholder: 'e.g. Balance due 45 days before travel' },
                },
                {
                  name: 'cancellation',
                  label: 'Cancellation',
                  type: 'textarea',
                  admin: { rows: 3 },
                },
              ],
            },
          ],
        },
        {
          label: 'Integration',
          fields: [
            {
              name: 'integration',
              type: 'select',
              required: true,
              defaultValue: 'manual',
              options: SUPPLIER_ADAPTERS.map((a) => ({ label: a.label, value: a.id })),
              admin: {
                description:
                  'How the website connects to this partner. Referral link: customers are sent to the partner after a notice. Manual: the team books with the partner.',
              },
            },
            {
              name: 'linkTemplate',
              label: 'Referral link',
              type: 'text',
              admin: {
                condition: (_, s) => s?.integration === 'link',
                description:
                  'The partner’s tracking link. For flight and hotel search, use {origin}, {destination}, {startDate}, {endDate} and {travellers} where the customer’s search should go. A tour’s own partner link is used before this.',
                placeholder: 'https://…',
              },
            },
          ],
        },
        {
          label: 'Internal',
          description: 'Only Super Administrators and Operations can see these fields.',
          fields: [
            {
              name: 'internal',
              type: 'group',
              label: false,
              access: { read: isOperationsField },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'contactName', type: 'text' },
                    { name: 'contactEmail', type: 'email' },
                    { name: 'contactPhone', type: 'text' },
                  ],
                },
                {
                  name: 'commission',
                  type: 'text',
                  admin: { placeholder: 'e.g. 8% of booking value, paid monthly' },
                },
                { name: 'agreementNotes', type: 'textarea' },
              ],
            },
          ],
        },
      ],
    },
  ],
}
