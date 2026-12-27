import Link from 'next/link'
import { ChevronLeft, ChevronRight, Compass } from 'lucide-react'
import { Suspense } from 'react'

import { Reveal, Stagger, StaggerItem } from '@/components/motion'
import {
  countPublished,
  DURATIONS,
  getListing,
  getListingDestinations,
  type ListingParams,
  SORTS,
  TOUR_CATEGORIES,
  VACATION_TYPES,
} from '@/lib/listings'
import type { Tour, Vacation } from '@/payload-types'

import { ListingFilters } from './ListingFilters'
import { TravelCard } from './TravelCard'

type Props = {
  kind: 'tours' | 'vacations'
  title: string
  intro: string
  params: ListingParams
}

export async function PackageListing({ kind, title, intro, params }: Props) {
  const basePath = kind === 'tours' ? '/tours' : '/vacations'
  const types = kind === 'tours' ? TOUR_CATEGORIES : VACATION_TYPES
  const [result, destinations, published] = await Promise.all([
    getListing(kind, params),
    getListingDestinations(kind),
    countPublished(kind),
  ])
  const noun = kind === 'tours' ? 'tours' : 'holiday packages'

  const typeLabel = (item: Tour | Vacation) => {
    const value = 'categories' in item ? item.categories?.[0] : item.packageTypes?.[0]
    return types.find((t) => t.value === value)?.label
  }

  const pageHref = (page: number) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter((e): e is [string, string] => Boolean(e[1])),
    )
    if (page > 1) qs.set('page', String(page))
    else qs.delete('page')
    const s = qs.toString()
    return s ? `${basePath}?${s}` : basePath
  }

  const destinationName = destinations.find((d) => d.slug === params.destination)?.name
  const askedFor = params.destination?.replace(/-/g, ' ')

  return (
    <>
      <section className="relative isolate overflow-hidden bg-green-900">
        <div
          aria-hidden
          className="hero-blob absolute -top-32 -right-24 -z-10 size-[28rem] rounded-full bg-sky-600/40 blur-3xl"
        />
        <Stagger immediate stagger={0.12} className="container-site py-16 sm:py-20">
          <StaggerItem as="h1" className="text-3xl text-white sm:text-5xl">
            {title}
          </StaggerItem>
          <StaggerItem as="p" className="mt-4 max-w-2xl text-lg text-white/80">
            {intro}
          </StaggerItem>
        </Stagger>
      </section>

      <section className="container-site py-10">
        {published === 0 ? (
          // Nothing is live yet: only partner-approved offerings are published (brief §3).
          <Reveal className="rounded-card border border-dashed border-line bg-sand px-6 py-14 text-center">
            <Compass className="mx-auto size-10 text-green-600" aria-hidden />
            <h2 className="mt-4 text-xl">Partner {noun} are on the way</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-charcoal-soft">
              We&apos;re working with partner operators to bring you {noun} with confirmed
              itineraries, prices and terms. Until then, tell us what you have in mind
              {askedFor && <span className="capitalize"> for {askedFor}</span>} and our team will
              help you plan.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/contact" className="btn-primary">
                Send us an enquiry
              </Link>
              <Link
                href="/blog"
                className="btn border border-line text-charcoal hover:border-green-600"
              >
                Get travel ideas
              </Link>
            </div>
          </Reveal>
        ) : (
          <>
            <Suspense>
              <ListingFilters
                typeLabel={kind === 'tours' ? 'Activity' : 'Holiday type'}
                types={types}
                destinations={destinations}
                durations={DURATIONS}
                sorts={SORTS}
              />
            </Suspense>

            <p className="mt-8 text-sm text-charcoal-soft" aria-live="polite">
              {result.totalDocs} {result.totalDocs === 1 ? 'result' : 'results'}
              {destinationName && <> in {destinationName}</>}
            </p>

            {result.docs.length > 0 ? (
              <Stagger
                as="ul"
                key={JSON.stringify(params)}
                immediate
                stagger={0.06}
                className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              >
                {result.docs.map((item) => (
                  <StaggerItem as="li" key={item.id}>
                    <TravelCard item={item} basePath={basePath} badge={typeLabel(item)} />
                  </StaggerItem>
                ))}
              </Stagger>
            ) : (
              <Reveal className="mt-6 rounded-card border border-dashed border-line bg-sand px-6 py-14 text-center">
                <Compass className="mx-auto size-10 text-green-600" aria-hidden />
                <h2 className="mt-4 text-xl">Nothing here yet — but we can still plan it</h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-charcoal-soft">
                  We don&apos;t have a published {kind === 'tours' ? 'tour' : 'package'} matching
                  these filters right now. Tell us what you have in mind and our team will put
                  together options for you.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link href="/contact" className="btn-primary">
                    Send us an enquiry
                  </Link>
                  <Link
                    href={`${kind === 'tours' ? '/vacations' : '/tours'}${params.destination ? `?destination=${params.destination}` : ''}`}
                    className="btn border border-line text-charcoal hover:border-green-600"
                  >
                    Browse {kind === 'tours' ? 'vacations' : 'tours'} instead
                  </Link>
                </div>
              </Reveal>
            )}

            {result.totalPages > 1 && (
              <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-2">
                {result.hasPrevPage && result.prevPage && (
                  <Link
                    href={pageHref(result.prevPage)}
                    className="grid size-10 place-items-center rounded-full border border-line hover:border-green-600"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="size-5" />
                  </Link>
                )}
                <span className="px-3 text-sm text-charcoal-soft">
                  Page {result.page} of {result.totalPages}
                </span>
                {result.hasNextPage && result.nextPage && (
                  <Link
                    href={pageHref(result.nextPage)}
                    className="grid size-10 place-items-center rounded-full border border-line hover:border-green-600"
                    aria-label="Next page"
                  >
                    <ChevronRight className="size-5" />
                  </Link>
                )}
              </nav>
            )}
          </>
        )}
      </section>
    </>
  )
}
