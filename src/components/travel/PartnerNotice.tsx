import Link from 'next/link'
import { ArrowLeft, ExternalLink, Info } from 'lucide-react'

import type { Partner } from '@/payload-types'

import { PartnerTerms } from './PartnerTerms'

type Props = {
  partner: Partner
  /** Where the customer will land, to show the partner's domain. */
  url: string
  /** What is being booked, e.g. a tour title or "your flight search". */
  subject: string
  continueHref: string
  back: { href: string; label: string }
  alternative: { href: string; label: string }
}

/**
 * The partner notice the brief requires (§7, §11): shown before a customer is sent to a
 * partner's website, saying who takes the booking and payment and on whose terms.
 */
export function PartnerNotice({ partner, url, subject, continueHref, back, alternative }: Props) {
  const host = new URL(url).hostname.replace(/^www\./, '')
  const points = [
    <>
      <strong>{partner.name}</strong> takes your booking and payment for {subject} on their own
      website ({host}), under their terms and privacy policy. VoyaAfrika does not take payment for
      it.
    </>,
    <>
      Prices and availability are set by {partner.name} and are only confirmed on their site.
      Changes, cancellations and refunds are handled by {partner.name}.
    </>,
    <>VoyaAfrika may receive a commission from {partner.name} for this referral.</>,
  ]

  return (
    <section className="bg-sand py-14 sm:py-20">
      <div className="container-site max-w-2xl">
        <Link
          href={back.href}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal-soft hover:text-green-600"
        >
          <ArrowLeft className="size-4" aria-hidden /> {back.label}
        </Link>

        <div className="mt-4 rounded-card border border-line bg-white p-6 shadow-xl shadow-green-900/5 sm:p-8">
          <p className="eyebrow text-orange-600">Before you go</p>
          <h1 className="mt-2 text-2xl sm:text-3xl">
            You&apos;re leaving VoyaAfrika to book with {partner.name}
          </h1>

          <ul className="mt-6 space-y-3 text-sm leading-relaxed">
            {points.map((p, i) => (
              <li key={i} className="flex gap-3">
                <Info className="mt-0.5 size-4 shrink-0 text-sky-600" aria-hidden />
                <span>{p}</span>
              </li>
            ))}
          </ul>

          <PartnerTerms
            partner={partner}
            className="mt-6 divide-y divide-line rounded-xl border border-line bg-sand/60 p-4"
          />

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {/* Plain link, no prefetch: the referral is only recorded when the customer clicks. */}
            <a href={continueHref} rel="nofollow" className="btn-primary flex-1 justify-center">
              Continue to {partner.name}
              <ExternalLink className="size-4" aria-hidden />
            </a>
            <Link
              href={alternative.href}
              className="btn flex-1 justify-center border border-line text-charcoal hover:border-green-600"
            >
              {alternative.label}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
