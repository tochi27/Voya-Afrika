import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Heart, MapPin } from 'lucide-react'

import { WishlistButton } from '@/components/account/WishlistButton'
import { WishlistHeading, WishlistItem } from '@/components/account/WishlistItem'
import { TravelCard } from '@/components/travel/TravelCard'
import { requireCustomer } from '@/lib/auth'
import { getCustomerWishlist } from '@/lib/bookings'
import { mediaUrl } from '@/lib/payload'
import type { Destination } from '@/payload-types'

export const metadata: Metadata = { title: 'My wishlist' }

function DestinationCard({ destination }: { destination: Destination }) {
  const img = mediaUrl(destination.heroImage, 'card')
  return (
    <div className="relative h-full">
      <Link
        href={`/tours?destination=${destination.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-green-900/10"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-sand">
          {img && (
            <Image
              src={img.url}
              alt={img.alt}
              fill
              sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          )}
          <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-green-700">
            Destination
          </span>
        </div>
        <div className="p-5">
          <p className="flex items-center gap-1 text-xs font-medium text-charcoal-soft">
            <MapPin className="size-3.5" aria-hidden />
            {destination.country}
          </p>
          <h3 className="mt-1.5 text-lg group-hover:text-green-600">{destination.name}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-charcoal-soft">{destination.summary}</p>
        </div>
      </Link>
      <WishlistButton
        relationTo="destinations"
        id={destination.id}
        title={destination.name}
        className="absolute top-3 right-3"
      />
    </div>
  )
}

export default async function WishlistPage() {
  const customer = await requireCustomer('/account/wishlist')
  const items = await getCustomerWishlist(customer)

  if (!items.length) {
    return (
      <div className="rounded-card border border-dashed border-line bg-sand/40 px-6 py-12 text-center">
        <Heart className="mx-auto size-10 text-orange-500" aria-hidden />
        <h2 className="mt-3 text-xl">Your wishlist is empty</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-charcoal-soft">
          Tap the heart on any destination, tour or vacation package to save it here for later.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/#destinations" className="btn-primary">
            Explore destinations
          </Link>
          <Link href="/tours" className="btn-secondary">
            Browse tours
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div>
      <WishlistHeading
        items={items.flatMap((w) =>
          typeof w.value === 'object' ? [{ relationTo: w.relationTo, id: w.value.id }] : [],
        )}
      />
      <ul className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((w) => {
          if (typeof w.value !== 'object') return null
          return (
            <WishlistItem
              key={`${w.relationTo}:${w.value.id}`}
              relationTo={w.relationTo}
              id={w.value.id}
            >
              {w.relationTo === 'destinations' ? (
                <DestinationCard destination={w.value as Destination} />
              ) : (
                <TravelCard
                  item={w.value}
                  basePath={w.relationTo === 'tours' ? '/tours' : '/vacations'}
                  badge={w.relationTo === 'tours' ? 'Tour' : 'Vacation'}
                />
              )}
            </WishlistItem>
          )
        })}
      </ul>
    </div>
  )
}
