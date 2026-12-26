import type { Field } from 'payload'

import { slugField } from './slug'

export const currencyField: Field = {
  name: 'currency',
  type: 'select',
  defaultValue: 'NGN',
  required: true,
  options: [
    { label: 'NGN (₦)', value: 'NGN' },
    { label: 'USD ($)', value: 'USD' },
  ],
}

/** Shared fields for Tours and Vacation packages. */
export const packageFields = (extra: Field[] = []): Field[] => [
  { name: 'title', type: 'text', required: true },
  slugField(),
  {
    name: 'featured',
    type: 'checkbox',
    admin: { position: 'sidebar', components: { Cell: '/components/admin/StatusCell#YesNoCell' } },
  },
  {
    type: 'tabs',
    tabs: [
      {
        label: 'Overview',
        fields: [
          ...extra,
          { name: 'destination', type: 'relationship', relationTo: 'destinations' },
          { name: 'summary', type: 'textarea', required: true, maxLength: 300 },
          { name: 'description', type: 'richText' },
          { name: 'heroImage', type: 'upload', relationTo: 'media', required: true },
          { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true },
        ],
      },
      {
        label: 'Itinerary',
        fields: [
          {
            name: 'durationDays',
            label: 'Duration (days)',
            type: 'number',
            min: 1,
            required: true,
          },
          {
            name: 'itinerary',
            type: 'array',
            labels: { singular: 'Day', plural: 'Days' },
            fields: [
              { name: 'day', type: 'number', required: true },
              { name: 'title', type: 'text', required: true },
              { name: 'description', type: 'textarea' },
            ],
          },
          {
            name: 'inclusions',
            type: 'array',
            fields: [{ name: 'item', type: 'text', required: true }],
          },
          {
            name: 'exclusions',
            type: 'array',
            fields: [{ name: 'item', type: 'text', required: true }],
          },
        ],
      },
      {
        label: 'Pricing & booking',
        fields: [
          {
            type: 'row',
            fields: [
              { name: 'priceFrom', label: 'Price from (per person)', type: 'number', min: 0 },
              currencyField,
            ],
          },
          {
            name: 'bookingMode',
            type: 'select',
            required: true,
            defaultValue: 'enquiry',
            options: [
              { label: 'Book & pay online', value: 'direct' },
              { label: 'Enquiry only', value: 'enquiry' },
              { label: 'Partner referral', value: 'partner' },
            ],
          },
          {
            name: 'partnerUrl',
            type: 'text',
            admin: { condition: (_, s) => s?.bookingMode === 'partner' },
          },
          {
            name: 'availability',
            type: 'array',
            admin: { description: 'Fixed departure dates. Leave empty for on-request.' },
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'startDate', type: 'date', required: true },
                  { name: 'seats', type: 'number', min: 0 },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]
