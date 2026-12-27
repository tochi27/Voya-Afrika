import type { Field, SelectFieldSingleValidation } from 'payload'

import { isOperationsField } from '@/access'

import { sampleField } from './sample'
import { slugField } from './slug'

/**
 * The brief allows online payment only for offerings VoyaAfrika is authorised and able to fulfil,
 * and partner referrals only with a named partner. Enforced when an offering is published.
 */
const validateBookingMode: SelectFieldSingleValidation = (value, { siblingData }) => {
  const s = siblingData as {
    partner?: unknown
    priceFrom?: number | null
    directApproved?: boolean | null
  }
  if (value === 'direct') {
    if (!s.partner) return 'Online payment needs the partner that fulfils this offering.'
    if (!s.priceFrom || s.priceFrom <= 0) return 'Online payment needs a partner-approved price.'
    if (!s.directApproved)
      return 'Tick the confirmation below before taking payment online, or choose "Enquiry only".'
  }
  if (value === 'partner' && !s.partner) return 'Choose the partner customers will be sent to.'
  return true
}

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
  sampleField({
    description:
      'Sample written for the preview, not a real offering. Keep sample items unpublished: the brief does not allow invented packages, prices or availability.',
  }),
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
              {
                name: 'priceFrom',
                label: 'Price from (per person)',
                type: 'number',
                min: 0,
                admin: { description: 'Only a price the partner has approved.' },
              },
              currencyField,
            ],
          },
          {
            name: 'partner',
            label: 'Partner / supplier',
            type: 'relationship',
            relationTo: 'partners',
            admin: {
              description:
                'Who fulfils this offering. Customers see the partner name and its deposit, payment and cancellation terms.',
            },
          },
          {
            name: 'bookingMode',
            type: 'select',
            required: true,
            defaultValue: 'enquiry',
            validate: validateBookingMode,
            options: [
              { label: 'Enquiry only', value: 'enquiry' },
              {
                label: 'Partner referral (customer books on the partner’s site)',
                value: 'partner',
              },
              { label: 'Book & pay online with VoyaAfrika', value: 'direct' },
            ],
            admin: {
              description:
                'Enquiry only is the safe default. Partner referral shows a notice before the customer leaves VoyaAfrika. Pay online only when VoyaAfrika can sell and fulfil this offering itself.',
            },
          },
          {
            name: 'partnerUrl',
            label: 'Partner link for this offering',
            type: 'text',
            admin: {
              condition: (_, s) => s?.bookingMode === 'partner',
              description:
                'The partner’s page for this exact offering, with your tracking code. Falls back to the partner’s referral link.',
              placeholder: 'https://…',
            },
          },
          {
            name: 'directApproved',
            label:
              'I confirm VoyaAfrika is authorised to sell this offering at this price and can fulfil it',
            type: 'checkbox',
            // Only Operations / Super Administrators can approve online payment.
            access: { create: isOperationsField, update: isOperationsField },
            admin: {
              condition: (_, s) => s?.bookingMode === 'direct',
              description:
                'Required for online payment. The partner must have approved the itinerary, price, availability and terms.',
            },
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
