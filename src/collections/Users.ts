import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminField, isStaff } from '@/access'

/** VoyaAfrika team members who sign in to the admin dashboard. */
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Team member', plural: 'Team members' },
  admin: {
    description:
      'People who can sign in to this admin, and what they can do.',
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role'],
    group: 'Admin',
  },
  auth: true,
  access: {
    admin: ({ req: { user } }) => user?.collection === 'users',
    read: isStaff,
    create: isAdmin,
    update: ({ req: { user }, id }) =>
      (user as { role?: string } | null)?.role === 'admin' ||
      (user?.collection === 'users' && user.id === id),
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      // The very first account is always an admin, so the dashboard can be bootstrapped.
      async ({ req, operation, data }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', req })
          if (totalDocs === 0) data.role = 'admin'
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      admin: { description: 'The first account created is always an Admin.' },
      access: { update: isAdminField },
      options: [
        { label: 'Admin — everything, including team and settings', value: 'admin' },
        { label: 'Editor — website content', value: 'editor' },
        { label: 'Agent — enquiries and bookings', value: 'agent' },
      ],
    },
  ],
}
