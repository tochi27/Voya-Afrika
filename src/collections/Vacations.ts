import type { CollectionConfig } from 'payload'

import { canEditOfferings, publishedOrStaff } from '@/access'
import { packageFields } from '@/fields/packageFields'

export const Vacations: CollectionConfig = {
  slug: 'vacations',
  labels: { singular: 'Vacation package', plural: 'Vacation packages' },
  admin: {
    description:
      'Holiday packages from partner operators. Add only partner-approved details, prices and availability.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'packageTypes', 'durationDays', 'priceFrom', '_status'],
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
