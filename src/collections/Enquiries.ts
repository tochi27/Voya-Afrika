import type { CollectionConfig } from 'payload'

import { isAdmin, isCustomerTeam } from '@/access'

/** Every form on the site (tours, transfers, visa, contact, support) lands here. */
export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  admin: {
    description: 'Messages from the website forms. Update the status as you work on each one.',
    useAsTitle: 'name',
    defaultColumns: ['name', 'type', 'status', 'assignedTo', 'createdAt'],
    group: 'Customers',
  },
  access: {
    // Public forms create enquiries; TODO: add rate limiting / captcha on the form endpoint
    create: () => true,
    read: isCustomerTeam,
    update: isCustomerTeam,
    delete: isAdmin,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          type: 'select',
          required: true,
          options: [
            { label: 'Flight request', value: 'flight' },
            { label: 'Hotel request', value: 'hotel' },
            { label: 'Tour', value: 'tour' },
            { label: 'Vacation package', value: 'vacation' },
            { label: 'Airport transfer', value: 'transfer' },
            { label: 'Visa assistance', value: 'visa' },
            { label: 'Visa consultation', value: 'visa-consultation' },
            { label: 'Support', value: 'support' },
            { label: 'General', value: 'general' },
          ],
        },
        {
          name: 'status',
          type: 'select',
          admin: { components: { Cell: '/components/admin/StatusCell#StatusCell' } },
          defaultValue: 'new',
          required: true,
          access: { create: () => false },
          options: [
            { label: 'New', value: 'new' },
            { label: 'In progress', value: 'in-progress' },
            { label: 'Quoted', value: 'quoted' },
            { label: 'Converted to booking', value: 'converted' },
            { label: 'Closed', value: 'closed' },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'email', type: 'email', required: true },
        { name: 'phone', type: 'text' },
      ],
    },
    { name: 'message', type: 'textarea' },
    {
      name: 'details',
      type: 'json',
      admin: {
        description:
          'Form-specific data: dates, passengers, pickup location, visa destination, etc.',
      },
    },
    { name: 'relatedTour', type: 'relationship', relationTo: ['tours', 'vacations'] },
    { name: 'customer', type: 'relationship', relationTo: 'customers' },
    {
      name: 'assignedTo',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar' },
      access: { create: () => false },
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      admin: { position: 'sidebar' },
      access: { create: () => false },
    },
  ],
}
