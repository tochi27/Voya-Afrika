import type { Access, CollectionConfig } from 'payload'

import { isAdmin, isCustomerTeam, isCustomerTeamField } from '@/access'
import { sendEmail } from '@/lib/email/send'
import { passwordResetEmail, welcomeEmail } from '@/lib/email/templates'

const selfOrCustomerTeam: Access = (args) => {
  if (isCustomerTeam(args) === true) return true
  const u = args.req.user as { collection?: string; id?: string | number } | null
  if (u?.collection === 'customers') return { id: { equals: u.id } }
  return false
}

/** Travellers who register on the website. Separate from staff accounts. */
export const Customers: CollectionConfig = {
  slug: 'customers',
  admin: {
    description: 'Website accounts. Customers manage their own details from their account page.',
    useAsTitle: 'email',
    defaultColumns: ['firstName', 'lastName', 'email', 'phone', 'createdAt'],
    group: 'Customers',
  },
  auth: {
    tokenExpiration: 60 * 60 * 24 * 7, // 7 days
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000, // 10 minutes after 5 failed attempts
    // TODO: enable once transactional email (Resend) is configured
    verify: false,
    forgotPassword: {
      expiration: 60 * 60 * 1000, // 1 hour
      // Link to the website's reset page, not the admin panel.
      generateEmailSubject: () => passwordResetEmail('').subject,
      generateEmailHTML: (args) => passwordResetEmail(args?.token ?? '').html,
    },
  },
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        // Don't hold up the sign-up response while the email is sent.
        if (operation === 'create')
          void sendEmail(req.payload, doc.email, welcomeEmail(doc.firstName))
        return doc
      },
    ],
  },
  access: {
    admin: () => false,
    create: () => true,
    read: selfOrCustomerTeam,
    update: selfOrCustomerTeam,
    delete: isAdmin,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'firstName', type: 'text', required: true },
        { name: 'lastName', type: 'text', required: true },
      ],
    },
    { name: 'phone', type: 'text' },
    { name: 'country', type: 'text' },
    {
      name: 'wishlist',
      type: 'relationship',
      relationTo: ['destinations', 'tours', 'vacations'],
      hasMany: true,
    },
    {
      name: 'marketingOptIn',
      label: 'Subscribed to newsletter',
      type: 'checkbox',
    },
    {
      name: 'notes',
      label: 'Internal notes',
      type: 'textarea',
      access: {
        create: isCustomerTeamField,
        read: isCustomerTeamField,
        update: isCustomerTeamField,
      },
    },
  ],
}
