import type { GlobalConfig, TextFieldSingleValidation } from 'payload'

import { anyone, isAdmin } from '@/access'

const url: TextFieldSingleValidation = (value) =>
  !value || /^https?:\/\/\S+$/.test(value) || 'Enter a full link starting with https://'

const social = (name: string, label: string, example: string) => ({
  name,
  label,
  type: 'text' as const,
  validate: url,
  admin: { placeholder: example },
})

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  admin: {
    group: 'Admin',
    description: 'Contact details and links shown across the website, in the footer and on Contact and Support.',
  },
  access: { read: anyone, update: isAdmin },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contact',
          fields: [
            {
              name: 'contact',
              type: 'group',
              label: false,
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'email',
                      type: 'email',
                      admin: {
                        description: 'Public enquiries address. Staff alerts also go here unless STAFF_NOTIFY_EMAIL is set.',
                      },
                    },
                    {
                      name: 'phone',
                      type: 'text',
                      admin: { placeholder: '+234 800 000 0000' },
                    },
                    {
                      name: 'whatsapp',
                      label: 'WhatsApp',
                      type: 'text',
                      admin: {
                        placeholder: '+234 800 000 0000',
                        description: 'Include the country code.',
                      },
                    },
                  ],
                },
                { name: 'address', type: 'textarea', admin: { rows: 3 } },
                {
                  name: 'officeHours',
                  type: 'text',
                  admin: { placeholder: 'Mon–Fri 9:00–17:00, Sat 10:00–14:00 (WAT)' },
                },
              ],
            },
          ],
        },
        {
          label: 'Social media',
          fields: [
            {
              name: 'social',
              type: 'group',
              label: false,
              admin: { description: 'Full profile links. Empty ones are hidden on the website.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    social('instagram', 'Instagram', 'https://instagram.com/…'),
                    social('facebook', 'Facebook', 'https://facebook.com/…'),
                    social('x', 'X (Twitter)', 'https://x.com/…'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    social('tiktok', 'TikTok', 'https://tiktok.com/@…'),
                    social('linkedin', 'LinkedIn', 'https://linkedin.com/company/…'),
                    social('youtube', 'YouTube', 'https://youtube.com/@…'),
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Promotional banner',
          fields: [
            {
              name: 'announcement',
              type: 'group',
              label: false,
              fields: [
                { name: 'enabled', type: 'checkbox', label: 'Show the banner' },
                { name: 'text', type: 'text' },
                { name: 'link', type: 'text' },
              ],
            },
          ],
        },
      ],
    },
  ],
}
