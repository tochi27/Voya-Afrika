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

/**
 * FAQs drawn from the launch scope and workflows in the developer brief (§3, §7, §11):
 * flights and hotels through partners, tours and holidays by enquiry, online payment only for
 * offerings VoyaAfrika sells directly, visa assistance and transfers not yet offered.
 * Still flagged as sample until VoyaAfrika confirms the wording.
 */
const faqs: Faq[] = [
  {
    category: 'booking',
    question: 'How do bookings work on VoyaAfrika?',
    featured: true,
    answer: [
      'There are three ways, and each page tells you which one applies:',
      '- Partner booking: you search or choose a trip here, then book and pay on our partner’s website. We always show you who the partner is before you leave VoyaAfrika.',
      '- Book with VoyaAfrika: for selected trips marked "Book now", you pay us securely online and our team arranges the booking.',
      '- Enquiry: you send us your plans and our team replies to help you plan.',
    ],
  },
  {
    category: 'booking',
    question: 'Who do I pay?',
    featured: true,
    answer: [
      'For partner bookings, you pay the partner on their website. VoyaAfrika does not take payment for those bookings.',
      'For trips marked "Book now", you pay VoyaAfrika online through Flutterwave, our payment provider. Your card details are entered on Flutterwave’s secure page and are never seen or stored by us.',
    ],
  },
  {
    category: 'booking',
    question: 'Which currencies are prices shown in?',
    answer: [
      'Prices are shown in Nigerian naira (NGN) or US dollars (USD), as marked on each item. Prices come from our partners. A price in a reply to an enquiry is an estimate until the supplier confirms it.',
    ],
  },
  {
    category: 'booking',
    question: 'When is a booking with VoyaAfrika confirmed?',
    answer: [
      'You receive a payment receipt by email when your payment goes through. Your booking is confirmed when our team has checked it with the partner who runs the trip, and we email you to confirm.',
    ],
  },
  {
    category: 'booking',
    question: 'Can I change or cancel a booking?',
    featured: true,
    answer: [
      'For a partner booking, contact the partner you booked with: changes, cancellations and refunds follow their terms.',
      'For a booking made with VoyaAfrika, contact us with your booking reference. What is possible depends on the partner’s terms shown on the trip page and on our Refund and Cancellation Policy.',
    ],
  },
  {
    category: 'flights-hotels',
    question: 'Can I book flights and hotels?',
    featured: true,
    answer: [
      'Flights and hotels are booked through approved booking partners. When partner search is available, you search on our Flights or Hotels page and complete your booking on the partner’s website.',
      'Until then, you can send a request from the Flights or Hotels page and our team will get back to you. Sending a request does not book or charge anything.',
    ],
  },
  {
    category: 'tours',
    question: 'Do you offer tours and holiday packages?',
    answer: [
      'Tours and holiday packages come from partner operators. We only list a trip once the partner has approved its itinerary, price, availability and terms.',
      'If you have a trip in mind now, send us an enquiry and our team will help you plan it.',
    ],
  },
  {
    category: 'tours',
    question: 'Where can I see a trip’s deposit and cancellation terms?',
    answer: [
      'Each listed trip names the partner that runs it and shows that partner’s deposit, payment and cancellation terms on the trip page.',
    ],
  },
  {
    category: 'visas',
    question: 'Do you offer visa assistance or airport transfers?',
    answer: [
      'Not yet. Both are planned services. You can register your interest, and we will contact you if we can help with your trip.',
      'VoyaAfrika does not issue visas and cannot guarantee that a visa will be granted. Visa decisions are made only by the relevant embassy, consulate or immigration authority.',
    ],
  },
  {
    category: 'account',
    question: 'Do I need an account?',
    answer: [
      'No. You can send enquiries and book with VoyaAfrika as a guest. An account shows your VoyaAfrika bookings in one place and lets you save destinations and trips to a wishlist. Bookings made on a partner’s website are managed with that partner.',
    ],
  },
  {
    category: 'account',
    question: 'How do I track my trip?',
    featured: true,
    answer: [
      'Use the Trip Tracker with your booking reference and the email address used for the booking. It shows bookings made with VoyaAfrika, with their status, dates and itinerary.',
    ],
  },
  {
    category: 'account',
    question: 'I forgot my password. What should I do?',
    answer: [
      'Use "Forgot password" on the sign-in page. We will email you a link to choose a new password. The link expires after one hour.',
    ],
  },
  {
    category: 'account',
    question: 'How do I contact VoyaAfrika?',
    answer: [
      'Send us a message from the Contact page, or use the phone, WhatsApp and email details shown there and in the footer. When you send an enquiry, we email you a reference number to quote.',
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

/**
 * About page from the owner's developer brief (section 3). The story is the owner's text.
 * Mission, vision and values are drawn from that story's wording and still need the owner's
 * review, so the page stays flagged as sample until they sign it off.
 * No key facts: none are confirmed for launch, and the band hides when empty.
 */
export function aboutFromBrief() {
  return {
    sample: true,
    intro:
      'VoyaAfrika was born from a vision to make travel more accessible, connected, and meaningful for everyone.',
    storyHeading: 'Our story',
    story: richText([
      'We believe that travel is more than moving from one destination to another. It is about discovering new cultures, creating lasting memories, building connections, and experiencing the world without unnecessary barriers.',
      'With Africa at the heart of our identity and the world as our destination, VoyaAfrika is building a technology-driven travel platform designed to simplify the entire travel experience.',
      'From flight bookings and hotel reservations to visa assistance, airport transfers, curated experiences, and intelligent trip tracking, we bring essential travel services together in one connected ecosystem.',
      'We are particularly passionate about making international travel easier for Africans while helping international travellers discover the richness, diversity, and opportunities Africa has to offer.',
      'We are not simply building another travel booking website. We are building a platform that supports travellers before, during, and after their journeys.',
      'VoyaAfrika — connecting destinations, cultures, and people through travel and technology.',
    ]),
    mission:
      'To simplify the entire travel experience, supporting travellers before, during and after their journeys.',
    vision: 'To make travel more accessible, connected, and meaningful for everyone.',
    stats: [],
    values: [
      {
        title: 'Rooted in Africa',
        icon: 'globe' as const,
        description: 'Africa at the heart of our identity, and the world as our destination.',
      },
      {
        title: 'Travel without barriers',
        icon: 'compass' as const,
        description:
          'Making international travel easier for Africans, and Africa easier to discover for visitors.',
      },
      {
        title: 'Connected travel',
        icon: 'sparkles' as const,
        description: 'Essential travel services brought together in one connected place.',
      },
      {
        title: 'With you throughout',
        icon: 'heart' as const,
        description: 'Support before, during and after your journey.',
      },
    ],
    team: [],
    accreditations: [],
  }
}

/** Contact details confirmed in the developer brief. Address and LinkedIn link are not yet known. */
export const contactFromBrief = {
  email: 'info@voyaafrikatravels.com',
  phone: '+234 808 037 1703',
  whatsapp: '+234 915 189 5365',
  instagram: 'https://www.instagram.com/voyaafrika',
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
      data: { ...aboutFromBrief(), image: photo.docs[0]?.id },
    })
    payload.logger.info('Filled the About page with the story from the developer brief')
  }

  // Contact details (only fills empty fields; never overwrites what staff entered)
  await fillContactDetails(payload)
}

export async function fillContactDetails(payload: Payload) {
  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const c = contactFromBrief
  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      contact: {
        ...settings.contact,
        email: settings.contact?.email || c.email,
        phone: settings.contact?.phone || c.phone,
        whatsapp: settings.contact?.whatsapp || c.whatsapp,
      },
      social: { ...settings.social, instagram: settings.social?.instagram || c.instagram },
    },
  })
}
