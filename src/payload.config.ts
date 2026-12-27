import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { BookingDocuments } from './collections/BookingDocuments'
import { Bookings } from './collections/Bookings'
import { Customers } from './collections/Customers'
import { Destinations } from './collections/Destinations'
import { Enquiries } from './collections/Enquiries'
import { Faqs } from './collections/Faqs'
import { LegalPages } from './collections/LegalPages'
import { Media } from './collections/Media'
import { Partners } from './collections/Partners'
import { Posts } from './collections/Posts'
import { Referrals } from './collections/Referrals'
import { Testimonials } from './collections/Testimonials'
import { Tours } from './collections/Tours'
import { Users } from './collections/Users'
import { Vacations } from './collections/Vacations'
import { AboutPage } from './globals/AboutPage'
import { SiteSettings } from './globals/SiteSettings'
import { emailAdapter } from './lib/email/adapter'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

if (!process.env.PAYLOAD_SECRET) {
  throw new Error('PAYLOAD_SECRET is not set. Copy .env.example to .env and fill it in.')
}

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL,
  email: emailAdapter(),
  admin: {
    user: Users.slug,
    dateFormat: 'd MMM yyyy, HH:mm',
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' | VoyaAfrika Admin',
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/brand/voyaafrika-mark.svg' }],
    },
    components: {
      graphics: {
        Logo: '/components/admin/AdminBrand#AdminLogo',
        Icon: '/components/admin/AdminBrand#AdminIcon',
      },
      beforeLogin: ['/components/admin/AdminBrand#LoginIntro'],
      afterLogin: ['/components/admin/AdminBrand#LoginFooter'],
      actions: ['/components/admin/AdminBrand#ViewSiteAction'],
      beforeDashboard: ['/components/admin/Dashboard#Dashboard'],
      views: {
        // Sign-out that also works for website customer sessions (shared login cookie).
        unauthorized: { Component: '/components/admin/Unauthorized#Unauthorized' },
      },
    },
  },
  collections: [
    // Travel
    Destinations,
    Tours,
    Vacations,
    Partners,
    // Content
    Posts,
    Faqs,
    LegalPages,
    Testimonials,
    Media,
    // Customers
    Enquiries,
    Bookings,
    BookingDocuments,
    Referrals,
    Customers,
    // Admin
    Users,
  ],
  globals: [AboutPage, SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  sharp,
  plugins: [],
})
