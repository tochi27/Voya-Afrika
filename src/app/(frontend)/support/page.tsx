import type { Metadata } from 'next'
import {
  ArrowRight,
  BookOpenCheck,
  Clock,
  CreditCard,
  FileText,
  Handshake,
  Mail,
  MapPinned,
  MessageCircle,
  Phone,
} from 'lucide-react'
import Link from 'next/link'

import { FaqList } from '@/components/content/FaqList'
import { PageHero } from '@/components/layout/PageHero'
import { Reveal, Stagger, StaggerItem } from '@/components/motion'
import { getFaqs, getSiteSettings } from '@/lib/payload'
import { legalNav } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Support',
  description: 'Get help with bookings, payments, partner bookings and your VoyaAfrika account.',
}
export const revalidate = 300

const topics = [
  {
    icon: MapPinned,
    title: 'Track my trip',
    text: 'Check your booking status and itinerary with your reference and email.',
    href: '/trip-tracker',
  },
  {
    icon: BookOpenCheck,
    title: 'Manage my bookings',
    text: 'Sign in to see all your bookings, documents and saved trips.',
    href: '/account/bookings',
  },
  {
    icon: CreditCard,
    title: 'Payments and refunds',
    text: 'How payment works, confirmation times and cancellations.',
    href: '/faqs#booking',
  },
  {
    icon: MessageCircle,
    title: 'Ask our team',
    text: 'Questions about a trip, a partner booking or your account.',
    href: '/contact',
  },
  {
    icon: Handshake,
    title: 'Booked with a partner?',
    text: 'Changes, cancellations and refunds for partner bookings are handled by that partner.',
    href: '/faqs#booking',
  },
  {
    icon: FileText,
    title: 'Policies',
    text: 'Booking conditions, refunds, terms and privacy.',
    href: '/legal/booking-conditions',
  },
]

export default async function SupportPage() {
  const [{ contact }, featured] = await Promise.all([getSiteSettings(), getFaqs(true)])

  const channels = [
    contact?.whatsapp && {
      icon: MessageCircle,
      label: 'WhatsApp',
      value: contact.whatsapp,
      href: `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`,
    },
    contact?.phone && {
      icon: Phone,
      label: 'Call us',
      value: contact.phone,
      href: `tel:${contact.phone.replace(/\s/g, '')}`,
    },
    contact?.email && {
      icon: Mail,
      label: 'Email',
      value: contact.email,
      href: `mailto:${contact.email}`,
    },
  ].filter(Boolean) as { icon: typeof Phone; label: string; value: string; href: string }[]

  return (
    <>
      <PageHero
        eyebrow="Support"
        title="How can we help?"
        intro="Find answers, manage your booking or get in touch with our travel specialists."
      />

      <section className="container-site py-16">
        <Stagger as="ul" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map(({ icon: Icon, title, text, href }) => (
            <StaggerItem as="li" key={title}>
              <Link
                href={href}
                className="group flex h-full gap-4 rounded-card border border-line bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-green-100 hover:shadow-lg"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-green-50 text-green-600 transition-colors duration-300 group-hover:bg-green-600 group-hover:text-white">
                  <Icon className="size-6" aria-hidden />
                </span>
                <span>
                  <span className="flex items-center gap-2 font-heading text-lg font-bold text-charcoal">
                    {title}
                    <ArrowRight
                      className="size-4 -translate-x-1 text-green-600 opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                      aria-hidden
                    />
                  </span>
                  <span className="mt-1 block text-sm text-charcoal-soft">{text}</span>
                </span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="bg-sand py-16">
        <div className="container-site grid gap-12 lg:grid-cols-[1.6fr_1fr]">
          <div className="min-w-0">
            <Reveal as="p" className="eyebrow">
              Popular questions
            </Reveal>
            <Reveal as="h2" className="mt-3 mb-6 text-3xl">
              Quick answers
            </Reveal>
            {featured.length > 0 ? (
              <FaqList faqs={featured} />
            ) : (
              <p className="text-charcoal-soft">Popular questions will appear here soon.</p>
            )}
            <Reveal className="mt-6">
              <Link
                href="/faqs"
                className="inline-flex items-center gap-2 font-semibold text-green-600 hover:text-green-700"
              >
                See all FAQs <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Reveal>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <Reveal className="rounded-card bg-green-900 p-7 text-white">
              <h2 className="text-xl text-white">Talk to us</h2>
              <p className="mt-2 text-sm text-white/75">
                Our team replies to every message. Include your booking reference if you have one.
              </p>
              {channels.length > 0 && (
                <ul className="mt-6 space-y-4">
                  {channels.map(({ icon: Icon, label, value, href }) => (
                    <li key={label}>
                      <a href={href} className="group flex items-center gap-3">
                        <span className="grid size-10 place-items-center rounded-xl bg-white/10 text-orange-400 transition-colors group-hover:bg-orange-500 group-hover:text-white">
                          <Icon className="size-5" aria-hidden />
                        </span>
                        <span className="text-sm">
                          <span className="block text-white/60">{label}</span>
                          <span className="font-semibold">{value}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {contact?.officeHours && (
                <p className="mt-6 flex items-center gap-2 border-t border-white/10 pt-5 text-sm text-white/75">
                  <Clock className="size-4 text-orange-400" aria-hidden /> {contact.officeHours}
                </p>
              )}
              <Link href="/contact" className="btn-primary mt-6 w-full">
                Send us a message
              </Link>
            </Reveal>

            <Reveal className="rounded-card border border-line bg-white p-7">
              <h2 className="text-lg">Our policies</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {legalNav.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-charcoal-soft hover:text-green-600">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </aside>
        </div>
      </section>
    </>
  )
}
