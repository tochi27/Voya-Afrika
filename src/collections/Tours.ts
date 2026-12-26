import type { CollectionConfig } from 'payload'

import { isContentEditor, publishedOrStaff } from '@/access'
import { packageFields } from '@/fields/packageFields'

export const Tours: CollectionConfig = {
  slug: 'tours',
  admin: {
    description:
      'Guided trips. Set "Booking mode" to take payment online or to collect enquiries.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'destination', 'durationDays', 'priceFrom', '_status'],
    group: 'Travel',
  },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: isContentEditor,
    update: isContentEditor,
    delete: isContentEditor,
  },
  fields: packageFields([
    {
      name: 'categories',
      type: 'select',
      hasMany: true,
      required: true,
      options: [
        { label: 'Safari & wildlife', value: 'safari' },
        { label: 'Beach', value: 'beach' },
        { label: 'Culture & heritage', value: 'culture' },
        { label: 'Adventure', value: 'adventure' },
        { label: 'City tour', value: 'city' },
        { label: 'Food & drink', value: 'food' },
      ],
    },
  ]),
}
