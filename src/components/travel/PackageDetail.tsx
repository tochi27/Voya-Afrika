import Image from 'next/image'
import Link from 'next/link'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { Check, Clock, Handshake, MapPin, X } from 'lucide-react'

import { WishlistButton } from '@/components/account/WishlistButton'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { Reveal, Stagger, StaggerItem } from '@/components/motion'
import { PhotoCredit } from '@/components/media/PhotoCredit'
import { canPayOnline } from '@/lib/checkout'
import { formatPrice, mediaCredit, mediaUrl } from '@/lib/payload'
import type { Tour, Vacation } from '@/payload-types'

import { PartnerTerms } from './PartnerTerms'

/** Detail page body shared by Tours and Vacation packages. */
export function PackageDetail({ item }: { item: Tour | Vacation }) {
  const hero = mediaUrl(item.heroImage, 'hero')
  const price = formatPrice(item.priceFrom, item.currency)
  const destination = typeof item.destination === 'object' ? item.destination : null

  const isTour = 'categories' in item
  const kind = isTour ? 'tours' : 'vacations'
  const partner = typeof item.partner === 'object' && item.partner ? item.partner : null
  const activePartner = partner?.status === 'active' ? partner : null

  // Referral: always via VoyaAfrika's notice page, never straight to the partner (brief §11).
  const cta =
    item.bookingMode === 'partner' && activePartner && !item.sample
      ? {
          href: `/go/${kind}/${item.slug}`,
          label: `Book with ${activePartner.name}`,
          note: 'You’ll see who handles your booking before you leave VoyaAfrika.',
        }
      : canPayOnline(item)
        ? { href: `/checkout/${kind}/${item.slug}`, label: 'Book now', note: null }
        : { href: '#enquire', label: 'Send an enquiry', note: null }

  return (
    <article>
      <header className="relative isolate flex min-h-[60vh] items-end overflow-hidden bg-green-900">
        {hero && (
          <Image
            src={hero.url}
            alt={hero.alt}
            fill
            priority
            sizes="100vw"
            className="-z-10 object-cover"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
        <PhotoCredit credit={mediaCredit(item.heroImage)} className="absolute right-4 bottom-4" />
        <div className="container-site pt-32 pb-12">
          <Stagger immediate>
            {destination && (
              <StaggerItem
                as="p"
                className="flex items-center gap-1.5 text-sm font-medium text-white/85"
              >
                <MapPin className="size-4" aria-hidden />
                {destination.name}, {destination.country}
              </StaggerItem>
            )}
            <StaggerItem as="h1" className="mt-2 max-w-3xl text-4xl text-white sm:text-5xl">
              {item.title}
            </StaggerItem>
            <StaggerItem as="p" className="mt-4 max-w-2xl text-lg text-white/85">
              {item.summary}
            </StaggerItem>
          </Stagger>
        </div>
      </header>

      <div className="container-site grid gap-12 py-16 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-14">
          {item.description && (
            <Reveal className="prose-voya">
              <RichText data={item.description} />
            </Reveal>
          )}

          {item.itinerary && item.itinerary.length > 0 && (
            <section>
              <Reveal as="h2" className="text-2xl">
                Itinerary
              </Reveal>
              <Stagger as="ol" className="mt-6 space-y-0 border-l-2 border-green-100 pl-8">
                {item.itinerary.map((day) => (
                  <StaggerItem as="li" key={day.id ?? day.day} className="relative pb-8 last:pb-0">
                    <span className="absolute top-0 -left-[2.6rem] grid size-8 place-items-center rounded-full bg-green-600 text-xs font-bold text-white">
                      {day.day}
                    </span>
                    <h3 className="text-lg">{day.title}</h3>
                    {day.description && (
                      <p className="mt-1 text-charcoal-soft">{day.description}</p>
                    )}
                  </StaggerItem>
                ))}
              </Stagger>
            </section>
          )}

          {(item.inclusions?.length || item.exclusions?.length) && (
            <section className="grid gap-8 sm:grid-cols-2">
              <IncludeList title="What's included" items={item.inclusions} included />
              <IncludeList title="Not included" items={item.exclusions} included={false} />
            </section>
          )}

          <section id="enquire" className="scroll-mt-24">
            <Reveal className="rounded-card border border-line bg-white p-6 shadow-xl shadow-green-900/5 sm:p-8">
              <h2 className="text-2xl">Enquire about this trip</h2>
              <p className="mt-1 mb-6 text-sm text-charcoal-soft">
                Tell us your dates and group size — we&apos;ll confirm availability and send you a
                tailored quote.
              </p>
              <EnquiryForm
                type={isTour ? 'tour' : 'vacation'}
                related={{ collection: isTour ? 'tours' : 'vacations', id: item.id }}
                extraFields={[
                  { name: 'travelDate', label: 'Preferred travel date', type: 'date', half: true },
                  {
                    name: 'travellers',
                    label: 'Number of travellers',
                    type: 'number',
                    min: 1,
                    required: true,
                    half: true,
                  },
                ]}
              />
            </Reveal>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Reveal className="rounded-card border border-line p-6 shadow-xl shadow-green-900/5">
            {price && (
              <p className="text-sm text-charcoal-soft">
                From{' '}
                <span className="block font-heading text-3xl font-bold text-charcoal">{price}</span>
                per person
              </p>
            )}
            <p className="mt-4 flex items-center gap-2 text-sm">
              <Clock className="size-4 text-green-600" aria-hidden />
              {item.durationDays} {item.durationDays === 1 ? 'day' : 'days'}
            </p>
            {cta.href.startsWith('#') ? (
              // Plain anchor: an in-page jump must not trigger a Next.js navigation.
              <a href={cta.href} className="btn-primary mt-6 w-full">
                {cta.label}
              </a>
            ) : (
              <Link href={cta.href} className="btn-primary mt-6 w-full">
                {cta.label}
              </Link>
            )}
            {cta.note && <p className="mt-2 text-center text-xs text-charcoal-soft">{cta.note}</p>}
            <WishlistButton
              relationTo={isTour ? 'tours' : 'vacations'}
              id={item.id}
              title={item.title}
              variant="inline"
              className="mt-3 w-full justify-center"
            />
            {activePartner && (
              <div className="mt-6 border-t border-line pt-5">
                <p className="flex items-center gap-2 text-sm">
                  <Handshake className="size-4 text-green-600" aria-hidden />
                  <span>
                    Operated by <strong>{activePartner.name}</strong>
                  </span>
                </p>
                <PartnerTerms partner={activePartner} className="mt-3 divide-y divide-line" />
              </div>
            )}
            <p className="mt-3 text-center text-xs text-charcoal-soft">
              Questions?{' '}
              <Link href="/support" className="text-green-600 underline">
                Talk to our team
              </Link>
            </p>
          </Reveal>
        </aside>
      </div>
    </article>
  )
}

function IncludeList({
  title,
  items,
  included,
}: {
  title: string
  items?: { item: string; id?: string | null }[] | null
  included: boolean
}) {
  if (!items?.length) return null
  const Icon = included ? Check : X
  return (
    <Reveal>
      <h2 className="text-xl">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {items.map((i) => (
          <li key={i.id ?? i.item} className="flex gap-2.5 text-sm">
            <Icon
              className={`mt-0.5 size-4 shrink-0 ${included ? 'text-green-600' : 'text-orange-600'}`}
              aria-hidden
            />
            {i.item}
          </li>
        ))}
      </ul>
    </Reveal>
  )
}
