import 'server-only'

import type { Partner, Tour, Vacation } from '@/payload-types'

import { isPackageKind, type PackageKind } from './checkout'
import { getPayloadClient } from './payload'
import { getSupplierAdapter } from './suppliers/registry'
import type { TripQuery } from './suppliers/types'

export type ReferralTarget = {
  kind: PackageKind
  item: Tour | Vacation
  partner: Partner
  url: string
}

/**
 * Where a "Book with our partner" button may send the customer, or null when it may not:
 * the offering must be published, real (not sample), in partner-referral mode, and its partner
 * active with a working referral link.
 */
export async function getReferralTarget(
  kind: string,
  slug: string,
): Promise<ReferralTarget | null> {
  if (!isPackageKind(kind)) return null
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: kind,
    where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    limit: 1,
    depth: 1,
  })
  const item = docs[0] as Tour | Vacation | undefined
  if (!item || item.sample || item.bookingMode !== 'partner') return null
  const partner = typeof item.partner === 'object' ? item.partner : null
  if (!partner || partner.status !== 'active') return null
  const url = getSupplierAdapter(partner.integration).referralUrl(partner, {
    offeringUrl: item.partnerUrl,
  })
  return url ? { kind, item, partner, url } : null
}

/* ------------------------------------------------------------------ */
/* Flights and hotels: search through an approved affiliate partner    */
/* ------------------------------------------------------------------ */

export type SearchService = 'flights' | 'hotels'
export const isSearchService = (v: string): v is SearchService => v === 'flights' || v === 'hotels'

/**
 * The approved partner that handles flight or hotel search, or null while none is active.
 * Live only once an affiliate account is approved and its partner record is set to Active with
 * a referral link (brief §9: approvals come before referral links are published).
 */
export async function getServicePartner(service: SearchService): Promise<Partner | null> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'partners',
    where: {
      and: [
        { status: { equals: 'active' } },
        { services: { in: [service] } },
        { integration: { not_equals: 'manual' } },
      ],
    },
    sort: 'updatedAt',
    limit: 10,
    depth: 0,
  })
  // The first partner whose connection can actually build a link.
  return (
    docs.find((p) => getSupplierAdapter(p.integration).referralUrl(p, { query: { service } })) ??
    null
  )
}

const clean = (v: string | string[] | undefined, max = 80) =>
  (Array.isArray(v) ? v[0] : (v ?? ''))
    .replace(/[^\p{L}\p{N} ,.'()-]/gu, '')
    .trim()
    .slice(0, max)
const day = (v: string | string[] | undefined) => {
  const s = Array.isArray(v) ? v[0] : v
  return s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : undefined
}

/** Reads a customer's search from the URL. Values only ever fill the partner's own link. */
export function readTripQuery(
  service: SearchService,
  sp: Record<string, string | string[] | undefined>,
): TripQuery {
  const travellers = Number.parseInt(clean(sp.travellers, 2), 10)
  return {
    service,
    origin: clean(sp.origin) || undefined,
    destination: clean(sp.destination) || undefined,
    startDate: day(sp.startDate),
    endDate: day(sp.endDate),
    travellers: travellers >= 1 && travellers <= 20 ? travellers : undefined,
  }
}

export function tripQueryString(q: TripQuery) {
  const qs = new URLSearchParams()
  for (const key of ['origin', 'destination', 'startDate', 'endDate', 'travellers'] as const) {
    const v = q[key]
    if (v != null && v !== '') qs.set(key, String(v))
  }
  return qs.toString()
}

export function describeTrip(q: TripQuery) {
  const where =
    q.service === 'flights'
      ? [q.origin, q.destination].filter(Boolean).join(' → ')
      : (q.destination ?? '')
  const when = [q.startDate, q.endDate].filter(Boolean).join(' to ')
  const label = q.service === 'flights' ? 'Flights' : 'Hotels'
  return [label, where, when].filter(Boolean).join(' · ')
}

export type ServiceReferral = {
  service: SearchService
  partner: Partner
  query: TripQuery
  url: string
}

export async function getServiceReferral(
  service: SearchService,
  query: TripQuery,
): Promise<ServiceReferral | null> {
  const partner = await getServicePartner(service)
  if (!partner) return null
  const url = getSupplierAdapter(partner.integration).referralUrl(partner, { query })
  return url ? { service, partner, query, url } : null
}

/* ------------------------------------------------------------------ */

type ReferralRecord = {
  partnerId: number
  itemType: 'tour' | 'vacation' | 'flight' | 'hotel'
  itemTitle: string
  item?: { relationTo: PackageKind; value: number }
  url: string
}

export const referralFromOffering = (t: ReferralTarget): ReferralRecord => ({
  partnerId: t.partner.id,
  itemType: t.kind === 'tours' ? 'tour' : 'vacation',
  itemTitle: t.item.title,
  item: { relationTo: t.kind, value: t.item.id },
  url: t.url,
})

export const referralFromSearch = (r: ServiceReferral): ReferralRecord => ({
  partnerId: r.partner.id,
  itemType: r.service === 'flights' ? 'flight' : 'hotel',
  itemTitle: describeTrip(r.query),
  url: r.url,
})

/** Logs a referral for commission matching. Never blocks the customer if it fails. */
export async function recordReferral(r: ReferralRecord, customerId?: number) {
  const payload = await getPayloadClient()
  try {
    await payload.create({
      collection: 'referrals',
      overrideAccess: true,
      data: {
        partner: r.partnerId,
        itemType: r.itemType,
        itemTitle: r.itemTitle,
        item: r.item,
        customer: customerId,
        destinationUrl: r.url,
      },
    })
  } catch (err) {
    payload.logger.error({ err }, 'Could not record partner referral')
  }
}
