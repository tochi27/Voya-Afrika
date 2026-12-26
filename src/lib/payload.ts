import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { LegalSlug } from '@/collections/LegalPages'
import type {
  Destination,
  Faq,
  LegalPage,
  Media,
  Post,
  Testimonial,
  Tour,
  Vacation,
} from '@/payload-types'

export const getPayloadClient = cache(async () => getPayload({ config }))

export const getSiteSettings = cache(async () => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site-settings', depth: 0 })
})

export const getFeaturedDestinations = cache(async (): Promise<Destination[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'destinations',
    where: { featured: { equals: true }, _status: { equals: 'published' } },
    sort: 'name',
    limit: 8,
    depth: 1,
  })
  return docs
})

export type Experience = ({ kind: 'tour' } & Tour) | ({ kind: 'vacation' } & Vacation)

export const getFeaturedExperiences = cache(async (): Promise<Experience[]> => {
  const payload = await getPayloadClient()
  const where = { featured: { equals: true }, _status: { equals: 'published' } } as const
  const [tours, vacations] = await Promise.all([
    payload.find({ collection: 'tours', where, limit: 6, depth: 1, sort: '-updatedAt' }),
    payload.find({ collection: 'vacations', where, limit: 6, depth: 1, sort: '-updatedAt' }),
  ])
  return [
    ...tours.docs.map((d) => ({ ...d, kind: 'tour' as const })),
    ...vacations.docs.map((d) => ({ ...d, kind: 'vacation' as const })),
  ].slice(0, 5)
})

export const getLatestPosts = cache(async (limit = 3): Promise<Post[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'posts',
    where: { _status: { equals: 'published' } },
    sort: '-publishedAt',
    limit,
    depth: 1,
  })
  return docs
})

export const getAboutPage = cache(async () => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'about-page', depth: 1 })
})

export const getFaqs = cache(async (featuredOnly = false): Promise<Faq[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'faqs',
    where: featuredOnly ? { featured: { equals: true } } : undefined,
    sort: 'order',
    limit: 200,
    depth: 0,
  })
  return docs
})

export const getLegalPage = cache(async (slug: LegalSlug): Promise<LegalPage | null> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'legal-pages',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
  })
  return docs[0] ?? null
})

export const POSTS_PER_PAGE = 9

export const getPosts = cache(
  async (category: Post['category'] | undefined, page: number) => {
    const payload = await getPayloadClient()
    return payload.find({
      collection: 'posts',
      where: {
        _status: { equals: 'published' },
        ...(category ? { category: { equals: category } } : {}),
      },
      sort: '-publishedAt',
      limit: POSTS_PER_PAGE,
      page,
      depth: 1,
    })
  },
)

export const getApprovedTestimonials = cache(async (): Promise<Testimonial[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'testimonials',
    where: { approved: { equals: true }, consent: { equals: true } },
    sort: '-createdAt',
    limit: 12,
    depth: 1,
  })
  return docs
})

/** Resolves an upload field to an image URL, preferring a named size. */
export function mediaUrl(
  media: number | Media | null | undefined,
  size?: 'thumbnail' | 'card' | 'hero',
): { url: string; alt: string } | null {
  if (!media || typeof media === 'number') return null
  const url = (size && media.sizes?.[size]?.url) || media.url
  return url ? { url: toRelative(url), alt: media.alt } : null
}

export type PhotoCredit = {
  author: string
  license?: string | null
  sourceUrl?: string | null
  licenseUrl?: string | null
}

/** Attribution for a licensed photo, or null for placeholders / own photos without a licence. */
export function mediaCredit(media: number | Media | null | undefined): PhotoCredit | null {
  if (!media || typeof media === 'number' || !media.credit || !media.license) return null
  return {
    author: media.credit,
    license: media.license,
    sourceUrl: media.sourceUrl,
    licenseUrl: media.licenseUrl,
  }
}

export const getCreditedMedia = cache(async (): Promise<Media[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'media',
    where: { license: { exists: true } },
    sort: 'alt',
    limit: 500,
    depth: 0,
  })
  return docs.filter((m) => m.license && m.credit)
})

/** Payload prefixes uploads with serverURL; keep own-server files relative for next/image. */
export function toRelative(url: string) {
  const origin = process.env.NEXT_PUBLIC_SERVER_URL
  return origin && url.startsWith(origin) ? url.slice(origin.length) : url
}

export function formatPrice(amount: number | null | undefined, currency: 'NGN' | 'USD' = 'NGN') {
  if (amount == null) return null
  return new Intl.NumberFormat(currency === 'NGN' ? 'en-NG' : 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}
