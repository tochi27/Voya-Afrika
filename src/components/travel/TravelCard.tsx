import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Clock, MapPin } from 'lucide-react'

import { WishlistButton } from '@/components/account/WishlistButton'
import { formatPrice, mediaUrl } from '@/lib/payload'
import type { Tour, Vacation } from '@/payload-types'

export function TravelCard({
  item,
  basePath,
  badge,
}: {
  item: Tour | Vacation
  basePath: '/tours' | '/vacations'
  badge?: string
}) {
  const img = mediaUrl(item.heroImage, 'card')
  const price = formatPrice(item.priceFrom, item.currency)
  const destination = typeof item.destination === 'object' ? item.destination : null

  return (
    <div className="relative h-full">
      <Link
        href={`${basePath}/${item.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-green-900/10"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-sand">
          {img && (
            <Image
              src={img.url}
              alt={img.alt}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          )}
          {badge && (
            <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-green-700">
              {badge}
            </span>
          )}
          <ArrowUpRight
            className="absolute top-3 right-16 size-9 rounded-full bg-orange-500 p-2 text-white opacity-0 transition duration-300 group-hover:rotate-45 group-hover:opacity-100"
            aria-hidden
          />
        </div>
        <div className="flex flex-1 flex-col p-5">
          {destination && (
            <p className="flex items-center gap-1 text-xs font-medium text-charcoal-soft">
              <MapPin className="size-3.5" aria-hidden />
              {destination.name}, {destination.country}
            </p>
          )}
          <h3 className="mt-1.5 text-lg transition-colors group-hover:text-green-600">
            {item.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm text-charcoal-soft">{item.summary}</p>
          <div className="mt-auto flex items-center justify-between border-t border-line pt-4 text-sm">
            <span className="flex items-center gap-1.5 text-charcoal-soft">
              <Clock className="size-4 text-green-600" aria-hidden />
              {item.durationDays} {item.durationDays === 1 ? 'day' : 'days'}
            </span>
            {price ? (
              <span className="text-charcoal-soft">
                From <strong className="font-heading text-base text-charcoal">{price}</strong>
              </span>
            ) : (
              <span className="font-medium text-green-600">Price on request</span>
            )}
          </div>
        </div>
      </Link>
      <WishlistButton
        relationTo={basePath === '/tours' ? 'tours' : 'vacations'}
        id={item.id}
        title={item.title}
        className="absolute top-3 right-3"
      />
    </div>
  )
}
