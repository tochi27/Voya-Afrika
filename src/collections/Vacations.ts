import type { CollectionConfig } from 'payload'

import { isContentEditor, publishedOrStaff } from '@/access'
import { packageFields } from '@/fields/packageFields'

export const Vacations: CollectionConfig = {
  slug: 'vacations',
  labels: { singular: 'Vacation package', plural: 'Vacation packages' },
  admin: {
    description:
      'Holiday packages such as beach, honeymoon and city breaks.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'packageTypes', 'durationDays', 'priceFrom', '_status'],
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
      name: 'packageTypes',
      type: 'select',
      hasMany: true,
      required: true,
      options: [
        { label: 'Honeymoon', value: 'honeymoon' },
        { label: 'Family', value: 'family' },
        { label: 'Luxury', value: 'luxury' },
        { label: 'Beach', value: 'beach' },
        { label: 'Adventure', value: 'adventure' },
        { label: 'Weekend getaway', value: 'weekend' },
        { label: 'International', value: 'international' },
      ],
    },
  ]),
}
