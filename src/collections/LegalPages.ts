import type { CollectionConfig } from 'payload'

import { anyone, isAdmin, isContentEditor } from '@/access'
import { sampleField } from '@/fields/sample'

export const legalSlugs = [
  { label: 'Privacy Policy', value: 'privacy-policy' },
  { label: 'Terms and Conditions', value: 'terms-and-conditions' },
  { label: 'Refund and Cancellation Policy', value: 'refund-and-cancellation' },
  { label: 'Booking Conditions', value: 'booking-conditions' },
] as const

export type LegalSlug = (typeof legalSlugs)[number]['value']

export const LegalPages: CollectionConfig = {
  slug: 'legal-pages',
  labels: { singular: 'Legal page', plural: 'Legal pages' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'lastUpdated', 'sample', 'updatedAt'],
    group: 'Content',
    description:
      'Policies linked in the footer and at checkout. Have them reviewed by a lawyer before launch.',
  },
  access: {
    read: anyone,
    create: isAdmin,
    update: isContentEditor,
    delete: isAdmin,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      label: 'Page',
      type: 'select',
      required: true,
      unique: true,
      index: true,
      options: [...legalSlugs],
      admin: { position: 'sidebar', description: 'Which policy page this is.' },
    },
    {
      name: 'lastUpdated',
      type: 'date',
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } },
    },
    sampleField({
      label: 'Draft',
      defaultValue: true,
      description:
        'Awaiting legal review. While ticked, the page shows a "draft" notice and is hidden from search engines.',
    }),
    {
      name: 'summary',
      type: 'textarea',
      admin: { description: 'One or two sentences shown under the page title.' },
    },
    { name: 'body', type: 'richText', required: true },
  ],
}
