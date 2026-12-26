import type { Metadata } from 'next'
import { CalendarCheck, ClipboardList, FileSearch, MessagesSquare } from 'lucide-react'

import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { PageHero } from '@/components/layout/PageHero'
import { Reveal, Stagger, StaggerItem } from '@/components/motion'

export const metadata: Metadata = {
  title: 'Visa Services',
  description: 'Visa requirements, document checklists, visa assistance and consultations.',
}

const services = [
  {
    icon: FileSearch,
    title: 'Destination requirements',
    text: 'Find out whether you need a visa, what type, and how long it usually takes.',
  },
  {
    icon: ClipboardList,
    title: 'Document checklists',
    text: 'A clear list of what to prepare — passport, photos, bank statements, invitations and more.',
  },
  {
    icon: CalendarCheck,
    title: 'Application assistance',
    text: 'Help completing forms, booking appointments and reviewing your documents before submission.',
  },
  {
    icon: MessagesSquare,
    title: 'Consultations',
    text: 'Speak with our team about complex trips, multiple destinations or previous refusals.',
  },
]

export default function VisaServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Visa services"
        title="Visa support, made clear"
        intro="Requirements, checklists and hands-on assistance for your next trip — so paperwork doesn't stand between you and your journey."
      />

      <section className="container-site py-16">
        <Stagger as="ul" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ icon: Icon, title, text }) => (
            <StaggerItem
              as="li"
              key={title}
              className="group rounded-card border border-line p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-green-900/5"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-gold-100 text-gold-600 transition-transform duration-500 group-hover:rotate-[360deg]">
                <Icon className="size-5" aria-hidden />
              </span>
              <h2 className="mt-4 text-lg">{title}</h2>
              <p className="mt-1 text-sm text-charcoal-soft">{text}</p>
            </StaggerItem>
          ))}
        </Stagger>

        {/* TODO: destination-by-destination visa information pages, managed in the CMS */}

        <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <Reveal as="h2" className="text-2xl sm:text-3xl">
              Request visa assistance or a consultation
            </Reveal>
            <Reveal as="p" delay={0.05} className="mt-3 text-charcoal-soft">
              Tell us where you&apos;re going and when. We&apos;ll reply with the requirements, a
              document checklist and how we can help.
            </Reveal>
            <Reveal as="p" delay={0.1} className="mt-4 text-xs text-charcoal-soft">
              Visa decisions are made solely by the relevant embassy or immigration authority.
              VoyaAfrika provides guidance and application support only.
            </Reveal>
          </div>
          <Reveal className="rounded-card border border-line bg-white p-6 shadow-xl shadow-green-900/5 sm:p-8">
            <EnquiryForm
              type="visa"
              extraFields={[
                { name: 'destination', label: 'Destination country', required: true, half: true },
                { name: 'nationality', label: 'Your nationality', required: true, half: true },
                {
                  name: 'purpose',
                  label: 'Purpose of travel',
                  type: 'select',
                  required: true,
                  half: true,
                  options: [
                    'Tourism',
                    'Business',
                    'Visiting family or friends',
                    'Study',
                    'Transit',
                    'Other',
                  ],
                },
                { name: 'travelDate', label: 'Planned travel date', type: 'date', half: true },
                {
                  name: 'service',
                  label: 'How can we help?',
                  type: 'select',
                  required: true,
                  half: true,
                  options: [
                    'Requirements & checklist',
                    'Application assistance',
                    'Book a consultation',
                  ],
                },
              ]}
              messageLabel="Anything else we should know?"
              messagePlaceholder="Previous visas, refusals, travel companions…"
              submitLabel="Send request"
            />
          </Reveal>
        </div>
      </section>
    </>
  )
}
