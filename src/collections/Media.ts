import type { CollectionConfig } from 'payload'

import { anyone, canEditOfferings, isContentEditor } from '@/access'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    group: 'Content',
    description:
      'Photos and images. Add the photographer credit and licence for any image you did not take.',
  },
  access: {
    read: anyone,
    // Operations also add photos for partner tours and packages.
    create: canEditOfferings,
    update: canEditOfferings,
    delete: isContentEditor,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      admin: {
        description: 'Describe what is actually in the photo (for screen readers and SEO).',
      },
    },
    {
      type: 'collapsible',
      label: 'Attribution',
      admin: {
        description:
          'Required for Creative Commons photos (e.g. CC BY-SA). Credited photos are shown on the Photo Credits page.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'credit', label: 'Photographer / owner', type: 'text' },
            { name: 'license', type: 'text', admin: { description: 'e.g. "CC BY-SA 4.0"' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'sourceUrl', label: 'Source page', type: 'text' },
            { name: 'licenseUrl', label: 'Licence URL', type: 'text' },
          ],
        },
      ],
    },
  ],
  upload: {
    mimeTypes: ['image/*'],
    focalPoint: true,
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 300, position: 'centre' },
      { name: 'card', width: 800, height: 600, position: 'centre' },
      { name: 'hero', width: 1920, height: undefined },
    ],
  },
}
