import type { CollectionConfig } from 'payload'

import { isContentEditor, publishedOrStaff } from '@/access'
import { sampleField } from '@/fields/sample'
import { slugField } from '@/fields/slug'

export const Destinations: CollectionConfig = {
  slug: 'destinations',
  admin: {
    description: 'Places featured on the homepage and linked from tours and vacations.',
    useAsTitle: 'name',
    defaultColumns: ['name', 'country', 'region', 'featured', '_status'],
    group: 'Travel',
  },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: isContentEditor,
    update: isContentEditor,
    delete: isContentEditor,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    sampleField({
      description:
        'Sample written for the preview. The brief asks for an approved list of 10–15 launch destinations from VoyaAfrika. Untick once this one is approved.',
    }),
    {
      name: 'featured',
      type: 'checkbox',
      admin: {
        position: 'sidebar',
        components: { Cell: '/components/admin/StatusCell#YesNoCell' },
      },
    },
    {
      type: 'row',
      fields: [
        { name: 'country', type: 'text', required: true },
        {
          name: 'region',
          type: 'select',
          required: true,
          options: [
            { label: 'West Africa', value: 'west-africa' },
            { label: 'East Africa', value: 'east-africa' },
            { label: 'Southern Africa', value: 'southern-africa' },
            { label: 'North Africa', value: 'north-africa' },
            { label: 'Central Africa', value: 'central-africa' },
            { label: 'Indian Ocean Islands', value: 'indian-ocean' },
            { label: 'International', value: 'international' },
          ],
        },
      ],
    },
    { name: 'summary', type: 'textarea', required: true, maxLength: 240 },
    { name: 'description', type: 'richText' },
    { name: 'heroImage', type: 'upload', relationTo: 'media', required: true },
    { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true },
    {
      name: 'travelInfo',
      type: 'group',
      fields: [
        { name: 'bestTimeToVisit', type: 'text' },
        { name: 'currency', type: 'text' },
        { name: 'languages', type: 'text' },
        { name: 'visaNotes', type: 'textarea' },
      ],
    },
    {
      name: 'location',
      type: 'group',
      admin: { description: 'Coordinates for Google Maps.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'lat', label: 'Latitude', type: 'number', min: -90, max: 90 },
            { name: 'lng', label: 'Longitude', type: 'number', min: -180, max: 180 },
          ],
        },
      ],
    },
  ],
}
