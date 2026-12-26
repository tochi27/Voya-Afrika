import type { Metadata } from 'next'
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'

import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { PageHero } from '@/components/layout/PageHero'
import { Reveal, Stagger, StaggerItem } from '@/components/motion'
import { getSiteSettings } from '@/lib/payload'

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Talk to the VoyaAfrika team about trips, bookings and travel services.',
}
export const revalidate = 300

export default async function ContactPage() {
  const { contact } = await getSiteSettings()

  const items = [
    contact?.phone && {
      icon: Phone,
      label: 'Phone',
      value: contact.phone,
      href: `tel:${contact.phone.replace(/\s/g, '')}`,
    },
    contact?.whatsapp && {
      icon: MessageCircle,
      label: 'WhatsApp',
      value: contact.whatsapp,
      href: `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`,
    },
    contact?.email && {
      icon: Mail,
      label: 'Email',
      value: contact.email,
      href: `mailto:${contact.email}`,
    },
    contact?.address && { icon: MapPin, label: 'Office', value: contact.address },
    contact?.officeHours && { icon: Clock, label: 'Office hours', value: contact.officeHours },
  ].filter(Boolean) as { icon: typeof Phone; label: string; value: string; href?: string }[]

  return (
    <>
      <PageHero
        eyebrow="Contact us"
        title="Let's plan your next journey"
        intro="Questions about a trip, a booking or our services? Send us a message and our team will get back to you."
      />
      <section className="container-site grid gap-12 py-16 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <Reveal as="h2" className="text-2xl">
            Get in touch
          </Reveal>
          {items.length > 0 ? (
            <Stagger as="ul" className="mt-6 space-y-5">
              {items.map(({ icon: Icon, label, value, href }) => (
                <StaggerItem as="li" key={label} className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-green-50 text-green-600">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div className="text-sm">
                    <p className="font-semibold text-charcoal">{label}</p>
                    {href ? (
                      <a
                        href={href}
                        className="whitespace-pre-line text-charcoal-soft hover:text-green-600"
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="whitespace-pre-line text-charcoal-soft">{value}</p>
                    )}
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            // Shown until contact details are added in Admin → Site Settings.
            <Reveal as="p" className="mt-4 text-sm text-charcoal-soft">
              Use the form and our team will reply by email. Phone, WhatsApp and office details will
              appear here soon.
            </Reveal>
          )}
        </div>

        <Reveal className="rounded-card border border-line bg-white p-6 shadow-xl shadow-green-900/5 sm:p-8">
          <EnquiryForm
            type="general"
            extraFields={[
              {
                name: 'topic',
                label: 'What can we help with?',
                type: 'select',
                required: true,
                half: true,
                options: [
                  'Planning a new trip',
                  'An existing booking',
                  'Flights or hotels',
                  'Visa services',
                  'Partnerships',
                  'Something else',
                ],
              },
            ]}
            messageLabel="Your message"
            messagePlaceholder="How can we help?"
            submitLabel="Send message"
          />
        </Reveal>
      </section>
    </>
  )
}
