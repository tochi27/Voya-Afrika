import type { CollectionConfig } from 'payload'

import { anyone, isContentEditor } from '@/access'
import { sampleField } from '@/fields/sample'

export const faqCategories = [
  { label: 'Booking & payments', value: 'booking' },
  { label: 'Tours & vacations', value: 'tours' },
  { label: 'Flights & hotels', value: 'flights-hotels' },
  { label: 'Visas & documents', value: 'visas' },
  { label: 'Airport transfers', value: 'transfers' },
  { label: 'Account & Trip Tracker', value: 'account' },
] as const

export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  admin: {
    useAsTitle: 'question',
    defaultColumns: ['question', 'category', 'featured', 'order', 'sample'],
    group: 'Content',
    description: 'Questions shown on the FAQs page. Featured ones also appear on the Support page.',
  },
  defaultSort: 'order',
  access: {
    read: anyone,
    create: isContentEditor,
    update: isContentEditor,
    delete: isContentEditor,
  },
  fields: [
    { name: 'question', type: 'text', required: true },
    { name: 'answer', type: 'richText', required: true },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [...faqCategories],
      admin: { position: 'sidebar' },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 100,
      admin: { position: 'sidebar', description: 'Lower numbers appear first.' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      admin: {
        position: 'sidebar',
        description: 'Also show this question on the Support page.',
        components: { Cell: '/components/admin/StatusCell#YesNoCell' },
      },
    },
    sampleField(),
  ],
}
