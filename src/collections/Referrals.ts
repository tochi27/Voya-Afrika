import type { CollectionConfig } from 'payload'

import { isAdmin, isOperations } from '@/access'

/**
 * One row each time a customer leaves VoyaAfrika for a partner, written by the /go route after
 * the customer has seen the partner notice. Use it to match partner commission reports.
 */
export const Referrals: CollectionConfig = {
  slug: 'referrals',
  labels: { singular: 'Partner referral', plural: 'Partner referrals' },
  admin: {
    description:
      'Each time a customer continued from VoyaAfrika to a partner’s website. Recorded automatically.',
    useAsTitle: 'itemTitle',
    defaultColumns: ['itemTitle', 'partner', 'customer', 'createdAt'],
    group: 'Customers',
  },
  access: {
    // Written by the server only.
    create: () => false,
    read: isOperations,
    update: () => false,
    delete: isAdmin,
  },
  fields: [
    { name: 'partner', type: 'relationship', relationTo: 'partners', required: true, index: true },
    {
      type: 'row',
      fields: [
        {
          name: 'itemType',
          type: 'select',
          required: true,
          options: [
            { label: 'Tour', value: 'tour' },
            { label: 'Vacation package', value: 'vacation' },
            { label: 'Flight', value: 'flight' },
            { label: 'Hotel', value: 'hotel' },
          ],
        },
        { name: 'itemTitle', type: 'text', required: true },
      ],
    },
    { name: 'item', type: 'relationship', relationTo: ['tours', 'vacations'] },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'customers',
      admin: { description: 'Set when the customer was signed in.' },
    },
    { name: 'destinationUrl', label: 'Sent to', type: 'text', required: true },
  ],
}
