import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Clock } from 'lucide-react'

import { Stagger, StaggerItem } from '@/components/motion'
import { type Experience, formatPrice, mediaUrl } from '@/lib/payload'
import { cn } from '@/lib/utils'

import { SectionHeading } from './SectionHeading'

const labels: Record<string, string> = {
  safari: 'Safari',
  beach: 'Beach holiday',
  culture: 'Cultural experience',
  adventure: 'Adventure tour',
  city: 'City tour',
  food: 'Food & drink',
  honeymoon: 'Honeymoon',
  family: 'Family holiday',
  luxury: 'Luxury escape',
  weekend: 'Weekend getaway',
  international: 'International',
}

function badgeFor(e: Experience) {
  const first = e.kind === 'tour' ? e.categories?.[0] : e.packageTypes?.[0]
  return (first && labels[first]) || (e.kind === 'tour' ? 'Tour' : 'Curated vacation')
}

export function FeaturedExperiences({ experiences }: { experiences: Experience[] }) {
  if (!experiences.length) return null

  return (
    <section className="relative isolate overflow-hidden bg-green-900 py-24">
      <div
        aria-hidden
        className="hero-blob absolute -top-40 left-1/3 -z-10 size-[36rem] rounded-full bg-green-600/30 blur-3xl"
      />
      <div className="container-site">
        <SectionHeading
          tone="light"
          eyebrow="Featured experiences"
          title="Journeys worth telling stories about"
          intro="Safaris, beach holidays, cultural immersions, adventure tours and curated vacations — hand-picked by our team."
          link={{ href: '/tours', label: 'Browse all experiences' }}
        />

        <Stagger
          as="ul"
          className="mt-12 grid auto-rows-[17rem] gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {experiences.map((e, i) => {
            const img = mediaUrl(e.heroImage, i === 0 ? 'hero' : 'card')
            const price = formatPrice(e.priceFrom, e.currency)
            const href = `/${e.kind === 'tour' ? 'tours' : 'vacations'}/${e.slug}`
            return (
              <StaggerItem
                as="li"
                key={`${e.kind}-${e.id}`}
                className={cn(i === 0 && 'md:col-span-2 lg:col-span-1 lg:row-span-2')}
              >
                <Link
                  href={href}
                  className="group relative block size-full overflow-hidden rounded-card ring-1 ring-white/10"
                >
                  {img && (
                    <Image
                      src={img.url}
                      alt={img.alt}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                      className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-green-900/95 via-green-900/30 to-transparent transition-opacity duration-500 group-hover:opacity-90" />
                  <span className="absolute top-4 left-4 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                    {badgeFor(e)}
                  </span>
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
                    <div>
                      <h3 className={cn('text-white', i === 0 ? 'text-2xl' : 'text-lg')}>
                        {e.title}
                      </h3>
                      <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/80">
                        <span className="flex items-center gap-1">
                          <Clock className="size-3.5" aria-hidden />
                          {e.durationDays} {e.durationDays === 1 ? 'day' : 'days'}
                        </span>
                        {price && (
                          <span>
                            From <strong className="text-orange-400">{price}</strong>
                          </span>
                        )}
                      </p>
                    </div>
                    <ArrowUpRight
                      className="size-10 shrink-0 rounded-full bg-orange-500 p-2.5 text-white transition duration-300 group-hover:rotate-45"
                      aria-hidden
                    />
                  </div>
                </Link>
              </StaggerItem>
            )
          })}
        </Stagger>
      </div>
    </section>
  )
}
