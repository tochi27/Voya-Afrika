/**
 * Starter content for the About page, FAQs and legal pages.
 * Everything is flagged as sample so the admin dashboard lists it until the
 * VoyaAfrika team has replaced or approved it. Legal text in particular is a
 * starting structure only and must be reviewed by a lawyer before launch.
 */
import type { Payload } from 'payload'

import type { LegalSlug } from '@/collections/LegalPages'

import { richText } from './richtext'

type Faq = {
  category: 'booking' | 'tours' | 'flights-hotels' | 'visas' | 'transfers' | 'account'
  question: string
  answer: string[]
  featured?: boolean
}

const faqs: Faq[] = [
  {
    category: 'booking',
    question: 'How do I book a tour or vacation?',
    featured: true,
    answer: [
      'Open the tour or vacation you like. If it shows "Book now", choose your date and number of travellers, enter the lead traveller details and pay securely online.',
      'If it shows "Enquire", send us your plans and our team will reply with availability and a quote.',
    ],
  },
  {
    category: 'booking',
    question: 'Which payment methods do you accept?',
    featured: true,
    answer: [
      'Online payments are processed securely by Flutterwave. You can pay by card and with the other methods Flutterwave offers at checkout. We never see or store your card details.',
    ],
  },
  {
    category: 'booking',
    question: 'When is my booking confirmed?',
    featured: true,
    answer: [
      'You receive a payment receipt by email as soon as your payment goes through. Our team then checks availability with our partners and confirms your booking by email, usually within one working day.',
    ],
  },
  {
    category: 'booking',
    question: 'Can I change or cancel my booking?',
    answer: [
      'Contact us as soon as possible with your booking reference. Whether a change or refund is possible, and any charges, depends on the trip and how close it is to departure. See our Refund and Cancellation Policy for details.',
    ],
  },
  {
    category: 'booking',
    question: 'Do I need an account to book?',
    answer: [
      'No. You can check out as a guest. Creating an account lets you see all your bookings in one place, save trips to your wishlist and check out faster next time.',
    ],
  },
  {
    category: 'tours',
    question: 'What is included in the tour price?',
    answer: [
      'Each tour page lists what is included and what is not, such as accommodation, meals, transport, park fees and guides. Prices are per person unless stated otherwise.',
    ],
  },
  {
    category: 'tours',
    question: 'Can you create a custom or private trip?',
    answer: [
      'Yes. Tell us where you would like to go, your dates, budget and interests using the enquiry form, and our travel specialists will put together a plan for you.',
    ],
  },
  {
    category: 'tours',
    question: 'Do you offer group or family discounts?',
    answer: [
      'For larger groups and families, send us an enquiry with the number of travellers. We will let you know about any group rates available for your dates.',
    ],
  },
  {
    category: 'flights-hotels',
    question: 'Can I book flights and hotels with VoyaAfrika?',
    answer: [
      'Flight and hotel search is coming soon. In the meantime, our team can help with flights and accommodation as part of a tour, vacation or custom trip. Just send us an enquiry.',
    ],
  },
  {
    category: 'visas',
    question: 'Can you help me get a visa?',
    featured: true,
    answer: [
      'Yes. Our visa services team can advise on requirements, help prepare your documents and guide you through the application. Start with the Visa Services page.',
      'Please note that the final decision on any visa is made by the embassy or immigration authority, so we cannot guarantee approval.',
    ],
  },
  {
    category: 'visas',
    question: 'How early should I apply for my visa?',
    answer: [
      'Processing times vary by country and season. As a rule, start at least six to eight weeks before you travel, and earlier for busy periods. Check that your passport is valid for at least six months beyond your return date.',
    ],
  },
  {
    category: 'transfers',
    question: 'How do I book an airport transfer?',
    answer: [
      'Fill in the form on the Airport Transfers page with your flight details, pickup and drop-off points and number of passengers. We will confirm your driver and price.',
    ],
  },
  {
    category: 'transfers',
    question: 'What happens if my flight is delayed?',
    answer: [
      'Include your flight number when you book so we can follow your arrival. If your plans change, contact us as soon as you can.',
    ],
  },
  {
    category: 'account',
    question: 'How do I track my trip?',
    featured: true,
    answer: [
      'Use the Trip Tracker with your booking reference and the email address used for the booking. You can see your booking status, travel dates and itinerary without signing in.',
    ],
  },
  {
    category: 'account',
    question: 'I forgot my password. What should I do?',
    answer: [
      'Use "Forgot password" on the sign-in page. We will email you a link to choose a new password. The link expires after one hour.',
    ],
  },
]

const legal: Record<LegalSlug, { title: string; summary: string; body: string[] }> = {
  'privacy-policy': {
    title: 'Privacy Policy',
    summary: 'How VoyaAfrika collects, uses and protects your personal data.',
    body: [
      'This policy explains what personal data VOYAAFRIKA TRAVEL SOLUTIONS ("VoyaAfrika", "we") collects when you use our website and services, why we collect it and the choices you have.',
      '## Information we collect',
      '- Contact details such as your name, email address and phone number',
      '- Booking details, including travel dates, destinations and traveller names',
      '- Travel documents you choose to share with us, such as passport details for bookings and visa applications',
      '- Account details if you create an account, such as your saved trips',
      '- Technical information such as your browser type and pages visited',
      '## How we use your information',
      '- To arrange and manage your bookings, enquiries and visa applications',
      '- To send booking confirmations, receipts and important travel updates',
      '- To respond to your questions and provide support',
      '- To improve our website and services',
      '- To send marketing messages, only where you have agreed to receive them',
      '## Sharing your information',
      'We share your information only where needed to deliver your trip, for example with airlines, hotels, tour operators, transfer providers and embassies, and with service providers who help us run our business, such as our payment processor. We do not sell your personal data.',
      '## Payments',
      'Online payments are processed by Flutterwave. Your card details are entered on their secure page and are not stored by VoyaAfrika.',
      '## Keeping your data safe',
      'We use appropriate technical and organisational measures to protect your data and keep it only for as long as needed for the purposes above or as required by law.',
      '## Your rights',
      'Under the Nigeria Data Protection Act 2023 and other applicable laws, you may have the right to access, correct or delete your data, to object to certain processing and to withdraw consent. To make a request, contact us using the details on our Contact page.',
      '## Changes to this policy',
      'We may update this policy from time to time. The date at the top shows when it was last changed.',
    ],
  },
  'terms-and-conditions': {
    title: 'Terms and Conditions',
    summary: 'The terms that apply when you use the VoyaAfrika website.',
    body: [
      'These terms apply to your use of the VoyaAfrika website. By using the website you agree to them. Bookings are also subject to our Booking Conditions.',
      '## About us',
      'This website is operated by VOYAAFRIKA TRAVEL SOLUTIONS. Our contact details are on the Contact page.',
      '## Using the website',
      '- You must provide accurate information when making an enquiry, booking or creating an account',
      '- You are responsible for keeping your account password secure',
      '- You must not misuse the website, for example by attempting to gain unauthorised access',
      '## Prices and availability',
      'We take care to keep prices and descriptions accurate, but errors can occur. Prices and availability are confirmed at the time of booking. If we discover an error after you book, we will contact you before going ahead.',
      '## Third-party services',
      'Some services, such as flights, hotels and activities, may be provided by third parties under their own terms. Links to other websites are provided for convenience and we are not responsible for their content.',
      '## Intellectual property',
      'The content on this website, including text, logos and design, belongs to VoyaAfrika or its licensors. Photographs are credited on our Photo Credits page.',
      '## Liability',
      'Nothing in these terms limits liability that cannot be limited by law. Subject to that, we are not liable for losses that were not foreseeable or that arise from events outside our reasonable control.',
      '## Governing law',
      'These terms are governed by the laws of the Federal Republic of Nigeria.',
    ],
  },
  'refund-and-cancellation': {
    title: 'Refund and Cancellation Policy',
    summary: 'What happens if you need to change or cancel a booking.',
    body: [
      'We understand that plans change. This policy explains how cancellations, changes and refunds work.',
      '## Cancelling a booking',
      'To cancel, contact us with your booking reference. Cancellations take effect on the date we receive your request in writing.',
      '## Cancellation charges',
      'Charges depend on how close to departure you cancel and on the terms of the suppliers involved. The charges that apply to your trip will be shown before you book and in your booking confirmation.',
      '- More than [X] days before departure: [charge to be confirmed]',
      '- Between [X] and [Y] days before departure: [charge to be confirmed]',
      '- Less than [Y] days before departure: [charge to be confirmed]',
      '## Changes',
      'We will try to accommodate changes to dates or travellers, subject to availability and any supplier charges.',
      '## If we cancel',
      'If we have to cancel your trip, we will offer you an alternative or a full refund of the amount you paid.',
      '## Refunds',
      'Approved refunds are paid to the original payment method. Processing times depend on your bank or card provider.',
      '## Non-refundable items',
      'Some services, such as certain flights, visa fees and special offers, may be non-refundable. These will be clearly marked.',
    ],
  },
  'booking-conditions': {
    title: 'Booking Conditions',
    summary: 'The conditions that apply to every booking made with VoyaAfrika.',
    body: [
      'These conditions form the contract between you and VOYAAFRIKA TRAVEL SOLUTIONS when you book a tour, vacation or other travel service with us.',
      '## Making a booking',
      'The person who makes the booking (the lead traveller) confirms they are authorised to accept these conditions on behalf of everyone in the booking, and that all details provided are correct.',
      '## Payment',
      'Full payment is required at the time of online booking unless stated otherwise. Your booking is confirmed once payment is received and we have confirmed availability with our suppliers.',
      '## Travel documents',
      'You are responsible for holding a valid passport, visas, health certificates and any other documents required for your trip. Check that your passport is valid for at least six months after your return date.',
      '## Health and insurance',
      'We strongly recommend comprehensive travel insurance covering cancellation, medical expenses and repatriation. Check vaccination and health requirements for your destination.',
      '## Changes by us',
      'Occasionally we may need to change parts of your trip. We will tell you as soon as possible and, for significant changes, offer you the choice of accepting the change, an alternative or a refund.',
      '## Your responsibilities',
      'Please follow the reasonable instructions of guides and suppliers, respect local laws and customs, and arrive on time for departures.',
      '## Complaints',
      'If something goes wrong during your trip, tell the supplier and contact us straight away so we can help. Send any complaint after your trip in writing within 28 days of your return.',
    ],
  },
}

export async function seedSiteContent(payload: Payload, { reset = false } = {}) {
  // FAQs
  const existingFaqs = await payload.count({ collection: 'faqs' })
  if (reset || existingFaqs.totalDocs === 0) {
    if (reset) await payload.delete({ collection: 'faqs', where: { sample: { equals: true } } })
    for (const [i, f] of faqs.entries()) {
      await payload.create({
        collection: 'faqs',
        data: {
          question: f.question,
          answer: richText(f.answer),
          category: f.category,
          featured: f.featured ?? false,
          order: (i + 1) * 10,
          sample: true,
        },
      })
    }
    payload.logger.info(`Created ${faqs.length} sample FAQs`)
  }

  // Legal pages (only the ones that do not exist yet, so edited policies are never overwritten)
  const today = new Date().toISOString()
  for (const [slug, page] of Object.entries(legal) as [LegalSlug, (typeof legal)[LegalSlug]][]) {
    const found = await payload.find({
      collection: 'legal-pages',
      where: { slug: { equals: slug } },
      limit: 1,
    })
    if (found.docs.length) continue
    await payload.create({
      collection: 'legal-pages',
      data: {
        title: page.title,
        slug,
        summary: page.summary,
        lastUpdated: today,
        sample: true,
        body: richText(page.body),
      },
    })
    payload.logger.info(`Created draft legal page: ${page.title}`)
  }

  // About page (only filled when empty)
  const about = await payload.findGlobal({ slug: 'about-page', depth: 0 })
  if (reset || !about.intro) {
    const photo = await payload.find({
      collection: 'media',
      where: { sourceUrl: { contains: 'Wale_Street' } },
      limit: 1,
      depth: 0,
    })
    await payload.updateGlobal({
      slug: 'about-page',
      data: {
        sample: true,
        intro:
          'VoyaAfrika brings flights, hotels, tours, vacations, transfers and visa support together in one place, with strong African roots and a world of destinations.',
        storyHeading: 'Our story',
        story: richText([
          'VoyaAfrika was founded to make travel across Africa and beyond simpler, safer and more inspiring. Too often, planning a trip means juggling different agents, websites and payment methods. We bring everything together in one connected platform.',
          'From a weekend at Victoria Falls to a once-in-a-lifetime safari, a beach escape in Zanzibar or a city break in London, our team handles the details so you can focus on the journey.',
          'We are proud of our African roots. We know the destinations, the people and the practicalities, and we want every traveller to discover the continent with confidence.',
        ]),
        image: photo.docs[0]?.id,
        mission:
          'To make travel planning simple and trustworthy, with clear prices, secure payments and real people ready to help.',
        vision:
          'To be the most trusted way for travellers to explore Africa and to discover the world from Africa.',
        stats: [
          { value: '6', label: 'Travel services in one place' },
          { value: '54', label: 'African countries to explore' },
          { value: '24/7', label: 'Online trip tracking' },
          { value: '1', label: 'Team from enquiry to return' },
        ],
        values: [
          {
            title: 'Rooted in Africa',
            icon: 'globe',
            description: 'Local knowledge and trusted partners across the continent.',
          },
          {
            title: 'Clear and honest',
            icon: 'shield',
            description: 'Transparent prices, secure payments and no hidden surprises.',
          },
          {
            title: 'Personal service',
            icon: 'heart',
            description: 'Real travel specialists who listen and plan around you.',
          },
          {
            title: 'Inspiring journeys',
            icon: 'compass',
            description: 'Experiences that stay with you long after you return.',
          },
        ],
        team: [],
        accreditations: [],
      },
    })
    payload.logger.info('Filled the About page with sample content')
  }
}
