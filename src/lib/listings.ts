import 'server-only'

import type { Where } from 'payload'

import type { Tour, Vacation } from '@/payload-types'

import { getPayloadClient } from './payload'

export const TOUR_CATEGORIES = [
  { value: 'safari', label: 'Safari & wildlife' },
  { value: 'beach', label: 'Beach' },
  { value: 'culture', label: 'Culture & heritage' },
  { value: 'adventure', label: 'Adventure' },
  { value: 'city', label: 'City tour' },
  { value: 'food', label: 'Food & drink' },
] as const

export const VACATION_TYPES = [
  { value: 'honeymoon', label: 'Honeymoon' },
  { value: 'family', label: 'Family' },
  { value: 'luxury', label: 'Luxury' },
  { value: 'beach', label: 'Beach' },
  { value: 'adventure', label: 'Adventure' },
  { value: 'weekend', label: 'Weekend getaway' },
  { value: 'international', label: 'International' },
] as const

export const DURATIONS = [
  { value: 'short', label: 'Up to 3 days', range: [1, 3] },
  { value: 'week', label: '4–7 days', range: [4, 7] },
  { value: 'long', label: '8+ days', range: [8, 365] },
] as const

export const SORTS = [
  { value: 'recommended', label: 'Recommended', sort: ['-featured', '-updatedAt'] },
  { value: 'price-asc', label: 'Price: low to high', sort: ['priceFrom'] },
  { value: 'price-desc', label: 'Price: high to low', sort: ['-priceFrom'] },
  { value: 'duration', label: 'Shortest first', sort: ['durationDays'] },
] as const

export const PAGE_SIZE = 12

export type ListingParams = {
  destination?: string
  type?: string
  duration?: string
  sort?: string
  page?: string
}

type Kind = 'tours' | 'vacations'

/** Reads the first value of a search param safely. */
export function param(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v
}

export async function getListingDestinations(kind: Kind) {
  const payload = await getPayloadClient()
  // Only destinations that actually have published items of this kind.
  const items = await payload.find({
    collection: kind,
    where: { _status: { equals: 'published' }, destination: { exists: true } },
    limit: 500,
    depth: 1,
    select: { destination: true },
  })
  const seen = new Map<string, string>()
  for (const item of items.docs) {
    const d = item.destination
    if (d && typeof d === 'object' && d.slug) seen.set(d.slug, d.name)
  }
  return [...seen]
    .map(([slug, name]) => ({ slug, name }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export async function getListing(kind: Kind, params: ListingParams) {
  const payload = await getPayloadClient()
  const and: Where[] = [{ _status: { equals: 'published' } }]

  if (params.destination) {
    const dest = await payload.find({
      collection: 'destinations',
      where: { slug: { equals: params.destination } },
      limit: 1,
      depth: 0,
    })
    const id = dest.docs[0]?.id
    // Unknown destination → no results rather than ignoring the filter.
    and.push({ destination: { equals: id ?? -1 } })
  }

  const typeOptions = kind === 'tours' ? TOUR_CATEGORIES : VACATION_TYPES
  if (params.type && typeOptions.some((o) => o.value === params.type)) {
    and.push({ [kind === 'tours' ? 'categories' : 'packageTypes']: { in: [params.type] } })
  }

  const duration = DURATIONS.find((d) => d.value === params.duration)
  if (duration) {
    and.push({ durationDays: { greater_than_equal: duration.range[0] } })
    and.push({ durationDays: { less_than_equal: duration.range[1] } })
  }

  const sort = (SORTS.find((s) => s.value === params.sort) ?? SORTS[0]).sort
  const page = Math.max(1, Number.parseInt(params.page ?? '1', 10) || 1)

  const result = await payload.find({
    collection: kind,
    where: { and },
    sort: [...sort],
    limit: PAGE_SIZE,
    page,
    depth: 1,
  })

  return result as typeof result & { docs: (Tour | Vacation)[] }
}
