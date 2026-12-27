import type { Payload, Where } from 'payload'

import { formatMoney } from '@/lib/format'

const DAY = 24 * 60 * 60 * 1000
const PLACEHOLDER_CREDIT = 'VoyaAfrika placeholder — replace with licensed photography'

const rtf = new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto' })

function timeAgo(iso: string, now: number) {
  const diff = (new Date(iso).getTime() - now) / 1000
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]
  for (const [unit, secs] of steps) {
    if (Math.abs(diff) >= secs) return rtf.format(Math.round(diff / secs), unit)
  }
  return 'just now'
}

export type ChecklistItem = {
  label: string
  done: boolean
  detail: string
  href: string
}

export type DashboardData = Awaited<ReturnType<typeof getDashboardData>>

const activePartner = (service: 'flights' | 'hotels'): Where => ({
  and: [
    { status: { equals: 'active' } },
    { services: { in: [service] } },
    { integration: { not_equals: 'manual' } },
  ],
})

export async function getDashboardData(payload: Payload) {
  const now = Date.now()
  const since30 = new Date(now - 30 * DAY).toISOString()
  const monthStart = new Date(
    new Date(now).getFullYear(),
    new Date(now).getMonth(),
    1,
  ).toISOString()

  const [
    newEnquiries,
    awaiting,
    paid30,
    customers,
    customersThisMonth,
    recentEnquiries,
    recentBookings,
    settings,
    about,
    sampleFaqs,
    totalFaqs,
    draftLegal,
    totalLegal,
    placeholders,
    stockPhotos,
    testimonials,
    approvedDestinations,
    reviewedPosts,
    flightPartners,
    hotelPartners,
  ] = await Promise.all([
    payload.count({ collection: 'enquiries', where: { status: { equals: 'new' } } }),
    payload.count({
      collection: 'bookings',
      where: { and: [{ status: { equals: 'pending' } }, { paymentStatus: { equals: 'paid' } }] },
    }),
    payload.find({
      collection: 'bookings',
      where: { 'payment.paidAt': { greater_than_equal: since30 } },
      limit: 500,
      depth: 0,
      select: { currency: true, payment: { amountPaid: true } },
    }),
    payload.count({ collection: 'customers' }),
    payload.count({
      collection: 'customers',
      where: { createdAt: { greater_than_equal: monthStart } },
    }),
    payload.find({ collection: 'enquiries', sort: '-createdAt', limit: 5, depth: 0 }),
    payload.find({ collection: 'bookings', sort: '-createdAt', limit: 5, depth: 0 }),
    payload.findGlobal({ slug: 'site-settings', depth: 0 }),
    payload.findGlobal({ slug: 'about-page', depth: 0 }),
    payload.count({ collection: 'faqs', where: { sample: { equals: true } } }),
    payload.count({ collection: 'faqs' }),
    payload.count({ collection: 'legal-pages', where: { sample: { equals: true } } }),
    payload.count({ collection: 'legal-pages' }),
    payload.count({ collection: 'media', where: { credit: { equals: PLACEHOLDER_CREDIT } } }),
    payload.count({ collection: 'media', where: { sourceUrl: { contains: 'wikimedia.org' } } }),
    payload.count({ collection: 'testimonials', where: { approved: { equals: true } } }),
    payload.count({
      collection: 'destinations',
      where: { and: [{ _status: { equals: 'published' } }, { sample: { not_equals: true } }] },
    }),
    payload.count({
      collection: 'posts',
      where: { and: [{ _status: { equals: 'published' } }, { sample: { not_equals: true } }] },
    }),
    payload.count({ collection: 'partners', where: activePartner('flights') }),
    payload.count({ collection: 'partners', where: activePartner('hotels') }),
  ])

  // Revenue received in the last 30 days, per currency.
  const revenue = new Map<string, number>()
  for (const b of paid30.docs) {
    const amount = b.payment?.amountPaid ?? 0
    if (amount > 0) revenue.set(b.currency, (revenue.get(b.currency) ?? 0) + amount)
  }
  const revenueText = revenue.size
    ? [...revenue].map(([cur, amt]) => formatMoney(amt, cur as 'NGN' | 'USD')).join(' · ')
    : formatMoney(0, 'NGN')

  const contact = settings.contact ?? {}
  const contactDone = Boolean(contact.email && contact.phone)
  const liveKeys = Boolean(
    process.env.FLUTTERWAVE_SECRET_KEY && !process.env.FLUTTERWAVE_SECRET_KEY.includes('_TEST'),
  )
  const emailMode = process.env.RESEND_API_KEY
    ? 'resend'
    : process.env.SMTP_HOST
      ? 'smtp'
      : 'console'

  const checklist: ChecklistItem[] = [
    {
      label: 'Contact details',
      done: contactDone,
      detail: contactDone
        ? 'Email and phone are set.'
        : 'Add the office email and phone. They show in the footer and on Contact.',
      href: '/admin/globals/site-settings',
    },
    {
      label: 'About page',
      done: !about.sample,
      detail: about.sample
        ? 'Still sample text. Add the company story and team.'
        : 'Real content in place.',
      href: '/admin/globals/about-page',
    },
    {
      label: 'Destinations',
      done: approvedDestinations.totalDocs >= 10,
      detail:
        approvedDestinations.totalDocs >= 10
          ? `${approvedDestinations.totalDocs} approved destinations live.`
          : `${approvedDestinations.totalDocs} approved so far. The brief plans 10–15 from VoyaAfrika's list; untick "Sample text" on each approved one.`,
      href: '/admin/collections/destinations',
    },
    {
      label: 'Blog articles',
      done: reviewedPosts.totalDocs >= 4,
      detail:
        reviewedPosts.totalDocs >= 4
          ? `${reviewedPosts.totalDocs} reviewed articles live.`
          : `${reviewedPosts.totalDocs} reviewed so far. Plan 4–6 original, reviewed articles for launch.`,
      href: '/admin/collections/posts',
    },
    {
      label: 'Flight and hotel partners',
      done: flightPartners.totalDocs > 0 && hotelPartners.totalDocs > 0,
      detail:
        flightPartners.totalDocs > 0 && hotelPartners.totalDocs > 0
          ? 'Partner search is live for flights and hotels.'
          : `Waiting on approved affiliate accounts (flights: ${flightPartners.totalDocs ? 'live' : 'not yet'}, hotels: ${hotelPartners.totalDocs ? 'live' : 'not yet'}). Until then, the pages take requests for the team.`,
      href: '/admin/collections/partners',
    },
    {
      label: 'FAQs',
      done: totalFaqs.totalDocs > 0 && sampleFaqs.totalDocs === 0,
      detail:
        sampleFaqs.totalDocs > 0
          ? `${sampleFaqs.totalDocs} of ${totalFaqs.totalDocs} answers still need checking.`
          : `${totalFaqs.totalDocs} answers reviewed.`,
      href: '/admin/collections/faqs?where[sample][equals]=true',
    },
    {
      label: 'Legal pages',
      done: totalLegal.totalDocs > 0 && draftLegal.totalDocs === 0,
      detail:
        draftLegal.totalDocs > 0
          ? `${draftLegal.totalDocs} of ${totalLegal.totalDocs} policies await legal review.`
          : 'All policies approved.',
      href: '/admin/collections/legal-pages',
    },
    {
      label: 'Photography',
      done: placeholders.totalDocs === 0 && stockPhotos.totalDocs === 0,
      detail:
        placeholders.totalDocs > 0
          ? `${placeholders.totalDocs} placeholder images to replace.`
          : stockPhotos.totalDocs > 0
            ? `${stockPhotos.totalDocs} Wikimedia stock photos in use. Swap in your own when ready.`
            : 'Using your own photos.',
      href: '/admin/collections/media',
    },
    {
      label: 'Testimonials',
      done: testimonials.totalDocs > 0,
      detail:
        testimonials.totalDocs > 0
          ? `${testimonials.totalDocs} approved reviews on the homepage.`
          : 'Add real customer reviews. The homepage section stays hidden until then.',
      href: '/admin/collections/testimonials',
    },
    {
      label: 'Online payments',
      done: liveKeys,
      detail: liveKeys
        ? 'Live Flutterwave keys are set.'
        : process.env.FLUTTERWAVE_SECRET_KEY
          ? 'Using Flutterwave test keys. No real money is taken.'
          : 'Flutterwave keys are not set.',
      href: '/admin/collections/bookings',
    },
    {
      label: 'Email delivery',
      done: emailMode === 'resend',
      detail:
        emailMode === 'resend'
          ? 'Sending through Resend.'
          : emailMode === 'smtp'
            ? 'Development mail server (Mailpit). Customers will not receive these.'
            : 'Not configured. Emails are only printed to the server log.',
      href: '/admin/globals/site-settings',
    },
  ]

  return {
    stats: {
      newEnquiries: newEnquiries.totalDocs,
      awaiting: awaiting.totalDocs,
      revenue: revenueText,
      paidCount: paid30.docs.filter((b) => (b.payment?.amountPaid ?? 0) > 0).length,
      customers: customers.totalDocs,
      customersThisMonth: customersThisMonth.totalDocs,
    },
    enquiries: recentEnquiries.docs.map((e) => ({
      id: e.id,
      name: e.name,
      type: e.type,
      status: e.status,
      when: timeAgo(e.createdAt, now),
    })),
    bookings: recentBookings.docs.map((b) => ({
      id: b.id,
      reference: b.reference ?? '—',
      name: b.contact?.name || b.itemTitle || 'Booking',
      title: b.itemTitle ?? '',
      status: b.status,
      paymentStatus: b.paymentStatus,
      amount: formatMoney(b.amount, b.currency as 'NGN' | 'USD'),
      when: timeAgo(b.createdAt, now),
    })),
    checklist,
    greeting: greetingFor(new Date(now)),
    today: new Intl.DateTimeFormat('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Africa/Lagos',
    }).format(new Date(now)),
  }
}

function greetingFor(d: Date) {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      hour: 'numeric',
      hour12: false,
      timeZone: 'Africa/Lagos',
    }).format(d),
  )
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
}
