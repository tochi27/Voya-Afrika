import type { GlobalConfig } from 'payload'

import { anyone, isContentEditor } from '@/access'
import { sampleField } from '@/fields/sample'

export const valueIcons = [
  { label: 'Compass', value: 'compass' },
  { label: 'Shield', value: 'shield' },
  { label: 'Heart', value: 'heart' },
  { label: 'Globe', value: 'globe' },
  { label: 'Sparkles', value: 'sparkles' },
  { label: 'People', value: 'users' },
] as const

export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  label: 'About page',
  admin: { group: 'Content' },
  access: { read: anyone, update: isContentEditor },
  fields: [
    sampleField(),
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Story',
          fields: [
            {
              name: 'intro',
              type: 'textarea',
              required: true,
              admin: { description: 'Shown in the page header.' },
            },
            { name: 'storyHeading', type: 'text', defaultValue: 'Our story' },
            { name: 'story', type: 'richText' },
            { name: 'image', type: 'upload', relationTo: 'media' },
            {
              type: 'row',
              fields: [
                { name: 'mission', type: 'textarea' },
                { name: 'vision', type: 'textarea' },
              ],
            },
          ],
        },
        {
          label: 'Highlights',
          fields: [
            {
              name: 'stats',
              label: 'Key facts',
              type: 'array',
              maxRows: 4,
              admin: { description: 'Short facts shown in a band, e.g. "6" / "travel services".' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', type: 'text', required: true },
                    { name: 'label', type: 'text', required: true },
                  ],
                },
              ],
            },
            {
              name: 'values',
              type: 'array',
              maxRows: 6,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'title', type: 'text', required: true },
                    { name: 'icon', type: 'select', options: [...valueIcons], defaultValue: 'compass' },
                  ],
                },
                { name: 'description', type: 'textarea', required: true },
              ],
            },
          ],
        },
        {
          label: 'Team & credentials',
          fields: [
            {
              name: 'team',
              type: 'array',
              admin: { description: 'Leave empty to hide the team section.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'name', type: 'text', required: true },
                    { name: 'role', type: 'text', required: true },
                  ],
                },
                { name: 'photo', type: 'upload', relationTo: 'media' },
                { name: 'bio', type: 'textarea' },
              ],
            },
            {
              name: 'accreditations',
              type: 'array',
              admin: {
                description:
                  'Licences and memberships (e.g. IATA, NANTA, CAC registration). Leave empty to hide.',
              },
              fields: [
                { name: 'name', type: 'text', required: true },
                { name: 'detail', type: 'text' },
              ],
            },
          ],
        },
      ],
    },
  ],
}
