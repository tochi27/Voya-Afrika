import type { CollectionConfig } from 'payload'

import { isContentEditor } from '@/access'

/**
 * Genuine customer reviews only. A review is shown on the website when it is
 * approved AND the customer has consented to publication.
 */
export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: {
    description: 'Customer reviews. Only approved reviews with consent appear on the website.',
    useAsTitle: 'name',
    defaultColumns: ['name', 'trip', 'rating', 'source', 'approved'],
    group: 'Content',
  },
  access: {
    read: ({ req: { user } }) =>
      user?.collection === 'users' ? true : { approved: { equals: true } },
    create: isContentEditor,
    update: isContentEditor,
    delete: isContentEditor,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, admin: { description: 'e.g. "Amaka O."' } },
        { name: 'location', type: 'text', admin: { description: 'e.g. "Lagos, Nigeria"' } },
      ],
    },
    { name: 'quote', type: 'textarea', required: true, maxLength: 400 },
    {
      type: 'row',
      fields: [
        { name: 'rating', type: 'number', min: 1, max: 5, defaultValue: 5 },
        { name: 'trip', type: 'text', admin: { description: 'What they booked' } },
        {
          name: 'source',
          type: 'select',
          required: true,
          options: [
            { label: 'Google review', value: 'google' },
            { label: 'Email / message', value: 'email' },
            { label: 'Social media', value: 'social' },
            { label: 'Post-trip survey', value: 'survey' },
          ],
        },
      ],
    },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    {
      name: 'consent',
      label: 'Customer consented to publication',
      type: 'checkbox',
      admin: {
        position: 'sidebar',
        components: { Cell: '/components/admin/StatusCell#YesNoCell' },
      },
    },
    {
      name: 'approved',
      label: 'Show on website',
      type: 'checkbox',
      admin: {
        position: 'sidebar',
        components: { Cell: '/components/admin/StatusCell#YesNoCell' },
      },
      validate: (
        value: boolean | null | undefined,
        { siblingData }: { siblingData: { consent?: boolean } },
      ) =>
        !value || siblingData?.consent ? true : 'Customer consent is required before publishing.',
    },
  ],
}
