import type { CollectionConfig } from 'payload'

import { canEditOfferings, publishedOrStaff } from '@/access'
import { packageFields } from '@/fields/packageFields'

export const Tours: CollectionConfig = {
  slug: 'tours',
  admin: {
    description:
      'Guided trips from partner operators. Add only partner-approved details; "Booking mode" sets enquiry, partner referral or online payment.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'destination', 'durationDays', 'priceFrom', '_status'],
    group: 'Travel',
  },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: canEditOfferings,
    update: canEditOfferings,
    delete: canEditOfferings,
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
