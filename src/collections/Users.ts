import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminField, isStaff, ROLE_OPTIONS, ROLES, roleOf } from '@/access'

/** VoyaAfrika team members who sign in to the admin dashboard. */
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Team member', plural: 'Team members' },
  admin: {
    description: 'People who can sign in to this admin, and what they can do.',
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
      roleOf(user) === ROLES.superAdmin || (user?.collection === 'users' && user.id === id),
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      // The very first account is always an admin, so the dashboard can be bootstrapped.
      async ({ req, operation, data }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', req })
          if (totalDocs === 0) data.role = ROLES.superAdmin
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
      defaultValue: ROLES.content,
      saveToJWT: true,
      admin: {
        description:
          'Roles proposed in the developer brief; final permissions to be confirmed by VoyaAfrika. The first account is always a Super Administrator.',
      },
      access: { update: isAdminField },
      options: ROLE_OPTIONS,
    },
  ],
}
