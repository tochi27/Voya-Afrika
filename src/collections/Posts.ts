import type { CollectionConfig } from 'payload'

import { isContentEditor, publishedOrStaff } from '@/access'
import { sampleField } from '@/fields/sample'
import { slugField } from '@/fields/slug'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Blog post', plural: 'Blog posts' },
  admin: {
    description: 'Articles for the Travel Blog. Save as draft until ready to publish.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishedAt', '_status'],
    group: 'Content',
  },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: isContentEditor,
    update: isContentEditor,
    delete: isContentEditor,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    sampleField({
      description:
        'Sample written for the preview, not a reviewed article. Sample articles are hidden from search engines. The brief asks for 4–6 original, reviewed articles at launch.',
    }),
    {
      name: 'category',
      type: 'select',
      required: true,
      admin: { position: 'sidebar' },
      options: [
        { label: 'Destination guide', value: 'guide' },
        { label: 'Travel tips', value: 'tips' },
        { label: 'Stories', value: 'stories' },
        { label: 'News', value: 'news' },
      ],
    },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar' } },
    { name: 'author', type: 'relationship', relationTo: 'users', admin: { position: 'sidebar' } },
    { name: 'excerpt', type: 'textarea', required: true, maxLength: 240 },
    { name: 'coverImage', type: 'upload', relationTo: 'media', required: true },
    { name: 'content', type: 'richText', required: true },
    {
      name: 'relatedDestinations',
      type: 'relationship',
      relationTo: 'destinations',
      hasMany: true,
    },
  ],
}
