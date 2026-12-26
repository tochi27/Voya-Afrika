import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Clock, MapPin } from 'lucide-react'

import { CheckoutForm } from '@/components/checkout/CheckoutForm'
import { getCurrentCustomer } from '@/lib/auth'
import {
  getBookablePackage,
  getDepartures,
  isPackageKind,
  earliestTravelDay,
  MAX_TRAVELLERS,
} from '@/lib/checkout'
import { isTestMode } from '@/lib/flutterwave'
import { mediaUrl } from '@/lib/payload'

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } }

type Props = { params: Promise<{ kind: string; slug: string }> }

export default async function CheckoutPage({ params }: Props) {
  const { kind, slug } = await params
  if (!isPackageKind(kind)) notFound()
  const pkg = await getBookablePackage(kind, slug)
  if (!pkg) notFound()

  const [departures, customer] = await Promise.all([getDepartures(kind, pkg), getCurrentCustomer()])
  const img = mediaUrl(pkg.heroImage, 'card')
  const destination = typeof pkg.destination === 'object' ? pkg.destination : null
  const minDate = earliestTravelDay()
  const allSoldOut = departures.length > 0 && departures.every((d) => d.seatsLeft === 0)

  return (
    <section className="bg-sand py-10 sm:py-14">
      <div className="container-site">
        <Link
          href={`/${kind}/${pkg.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal-soft hover:text-green-600"
        >
          <ArrowLeft className="size-4" aria-hidden /> Back to trip details
        </Link>

        <div className="mt-4 flex flex-col gap-4 rounded-card border border-line bg-white p-4 sm:flex-row sm:items-center">
          {img && (
            <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl sm:w-40">
              <Image src={img.url} alt={img.alt} fill sizes="160px" className="object-cover" />
            </div>
          )}
          <div>
            <p className="eyebrow text-orange-600">Book your trip</p>
            <h1 className="mt-1 text-2xl sm:text-3xl">{pkg.title}</h1>
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-charcoal-soft">
              {destination && (
                <span className="flex items-center gap-1">
                  <MapPin className="size-4 text-green-600" aria-hidden />
                  {destination.name}, {destination.country}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="size-4 text-green-600" aria-hidden />
                {pkg.durationDays} {pkg.durationDays === 1 ? 'day' : 'days'}
              </span>
            </p>
          </div>
        </div>

        <div className="mt-8">
          {allSoldOut ? (
            <div className="rounded-card border border-line bg-white p-8 text-center">
              <h2 className="text-xl">All departures are sold out</h2>
              <p className="mt-2 text-sm text-charcoal-soft">
                Send us an enquiry and we&apos;ll let you know about new dates.
              </p>
              <Link href={`/${kind}/${pkg.slug}#enquire`} className="btn-primary mt-5">
                Send an enquiry
              </Link>
            </div>
          ) : (
            <CheckoutForm
              kind={kind}
              slug={pkg.slug ?? slug}
              pricePerPerson={pkg.priceFrom!}
              currency={pkg.currency ?? 'NGN'}
              departures={departures}
              minDate={minDate}
              maxTravellers={MAX_TRAVELLERS}
              prefill={{
                name: customer ? `${customer.firstName} ${customer.lastName}` : undefined,
                email: customer?.email,
                phone: customer?.phone ?? undefined,
              }}
              testMode={isTestMode()}
            />
          )}
          {!customer && !allSoldOut && (
            <p className="mt-6 text-center text-sm text-charcoal-soft">
              Have an account?{' '}
              <Link
                href={`/login?next=${encodeURIComponent(`/checkout/${kind}/${pkg.slug}`)}`}
                className="font-semibold text-green-600"
              >
                Sign in
              </Link>{' '}
              to keep this booking in your dashboard. Or continue as a guest.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
